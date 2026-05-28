// Sökruten inkluderar kategorier i globalBucketItem + description i userBucketItem
// Med fuzzy search fallback när inga exakta träffar hittas

import { db } from '@/db'
import { globalBucketItems, userBucketItems } from '@/db/schema'
import { ilike, or, eq, sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get("search")

  if (!search || search.trim().length === 0) {
    return NextResponse.json({ results: [], suggestions: [] })
  }

  const searchTrimmed = search.trim()
  
  // Exact search - existing behavior
  const exactResults = await db
    .select()
    .from(userBucketItems)
    .innerJoin(globalBucketItems, eq(userBucketItems.itemId, globalBucketItems.id))
    .where(
      or( 
        ilike(userBucketItems.description, `%${searchTrimmed}%`),
        ilike(globalBucketItems.title, `%${searchTrimmed}%`),
        ilike(globalBucketItems.subcategory, `%${searchTrimmed}%`),
        ilike(globalBucketItems.category, `%${searchTrimmed}%`)
      )
    )

  // If exact matches found, return them
  if (exactResults.length > 0) {
    return NextResponse.json({ results: exactResults, suggestions: [] })
  }

  // Fuzzy search fallback - only when 0 exact matches
  const fuzzySearchResults = await db
    .select({
      id: globalBucketItems.id,
      title: globalBucketItems.title,
      category: globalBucketItems.category,
      subcategory: globalBucketItems.subcategory,
      similarity: sql<number>`similarity("global_bucket_items".title, ${searchTrimmed})`,
    })
    .from(globalBucketItems)
    .where(sql`similarity("global_bucket_items".title, ${searchTrimmed}) > 0.35`)
    .orderBy(sql`similarity("global_bucket_items".title, ${searchTrimmed}) DESC`)
    .limit(5)

  // Also search in subcategory and category for more suggestions
  const fuzzySubcategory = await db
    .select({
      id: globalBucketItems.id,
      title: globalBucketItems.title,
      category: globalBucketItems.category,
      subcategory: globalBucketItems.subcategory,
      similarity: sql<number>`similarity("global_bucket_items".subcategory, ${searchTrimmed})`,
    })
    .from(globalBucketItems)
    .where(sql`similarity("global_bucket_items".subcategory, ${searchTrimmed}) > 0.35`)
    .orderBy(sql`similarity("global_bucket_items".subcategory, ${searchTrimmed}) DESC`)
    .limit(3)

  const fuzzyCategory = await db
    .select({
      id: globalBucketItems.id,
      title: globalBucketItems.title,
      category: globalBucketItems.category,
      subcategory: globalBucketItems.subcategory,
      similarity: sql<number>`similarity("global_bucket_items".category, ${searchTrimmed})`,
    })
    .from(globalBucketItems)
    .where(sql`similarity("global_bucket_items".category, ${searchTrimmed}) > 0.35`)
    .orderBy(sql`similarity("global_bucket_items".category, ${searchTrimmed}) DESC`)
    .limit(2)

  // Combine and deduplicate suggestions
  const allSuggestions = [...fuzzySearchResults, ...fuzzySubcategory, ...fuzzyCategory]
  const uniqueSuggestions = allSuggestions.filter(
    (item, index, self) => index === self.findIndex((t) => t.id === item.id)
  )
  .sort((a, b) => (b.similarity as number) - (a.similarity as number))
  .slice(0, 5)

  // Return empty results with suggestions if any fuzzy matches found
  return NextResponse.json({ 
    results: [], 
    suggestions: uniqueSuggestions.map(s => ({
      title: s.title,
      category: s.category,
      subcategory: s.subcategory,
    }))
  })
}