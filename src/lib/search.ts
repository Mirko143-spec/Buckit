"use server"

import { db } from "@/db"
import { globalBucketItems, userBucketItems } from "@/db/schema"
import { ilike, or, eq, sql } from "drizzle-orm"
import { getExploreThresholds } from "@/admin/config/search-threshold"

export interface SearchResult {
  id: string
  title: string
  category: string
  subcategory: string
  icon: string | null
}

export interface FuzzySuggestion {
  title: string
  category: string | null
  subcategory: string | null
}

export async function searchActivities(query: string, context: "explore" | "feed" = "explore"): Promise<{
  results: SearchResult[]
  suggestions: FuzzySuggestion[]
}> {
  if (!query || query.trim().length === 0) {
    return { results: [], suggestions: [] }
  }

  const searchTrimmed = query.trim()

  // Exact search on global bucket items
  const exactResults = await db
    .select({
      id: globalBucketItems.id,
      title: globalBucketItems.title,
      category: globalBucketItems.category,
      subcategory: globalBucketItems.subcategory,
      icon: globalBucketItems.icon,
    })
    .from(globalBucketItems)
    .where(
      or(
        ilike(globalBucketItems.title, `%${searchTrimmed}%`),
        ilike(globalBucketItems.subcategory, `%${searchTrimmed}%`),
        ilike(globalBucketItems.category, `%${searchTrimmed}%`)
      )
    )

  if (exactResults.length > 0) {
    return { 
      results: exactResults.map(r => ({
        id: r.id,
        title: r.title,
        category: r.category || "",
        subcategory: r.subcategory || "",
        icon: r.icon,
      })), 
      suggestions: [] 
    }
  }

  // Fuzzy search - only if no exact matches
  // Progressive fallback: use configured thresholds
  const configuredThresholds = getExploreThresholds();
  const shortQuery = searchTrimmed.length <= 5;
  const thresholds = shortQuery 
    ? [...configuredThresholds, 0.15, 0.10]
    : configuredThresholds;
  type SuggestionRow = { id: string; title: string; category: string | null; subcategory: string | null };
  let allSuggestions: SuggestionRow[] = [];
  
  for (const threshold of thresholds) {
    const fuzzyTitle = await db
      .select({
        id: globalBucketItems.id,
        title: globalBucketItems.title,
        category: globalBucketItems.category,
        subcategory: globalBucketItems.subcategory,
      })
      .from(globalBucketItems)
      .where(sql`similarity("global_bucket_items".title, ${searchTrimmed}) > ${threshold}`)
      .orderBy(sql`similarity("global_bucket_items".title, ${searchTrimmed}) DESC`)
      .limit(3)

    const fuzzySub = await db
      .select({
        id: globalBucketItems.id,
        title: globalBucketItems.title,
        category: globalBucketItems.category,
        subcategory: globalBucketItems.subcategory,
      })
      .from(globalBucketItems)
      .where(sql`similarity("global_bucket_items".subcategory, ${searchTrimmed}) > ${threshold}`)
      .orderBy(sql`similarity("global_bucket_items".subcategory, ${searchTrimmed}) DESC`)
      .limit(2)

    const fuzzyCat = await db
      .select({
        id: globalBucketItems.id,
        title: globalBucketItems.title,
        category: globalBucketItems.category,
        subcategory: globalBucketItems.subcategory,
      })
      .from(globalBucketItems)
      .where(sql`similarity("global_bucket_items".category, ${searchTrimmed}) > ${threshold}`)
      .orderBy(sql`similarity("global_bucket_items".category, ${searchTrimmed}) DESC`)
      .limit(1)

    allSuggestions = [...allSuggestions, ...fuzzyTitle, ...fuzzySub, ...fuzzyCat];
    
    // If we found suggestions at this threshold, use them
    if (allSuggestions.length > 0) break;
  }

  // Deduplicate and limit
  const uniqueSuggestions = allSuggestions.filter(
    (item, index, self) => index === self.findIndex((t) => t.id === item.id)
  ).slice(0, 5)

  return {
    results: [],
    suggestions: uniqueSuggestions.map(s => ({
      title: s.title,
      category: s.category,
      subcategory: s.subcategory,
    })),
  }
}