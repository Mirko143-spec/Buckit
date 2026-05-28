import { db } from "@/db";
import { userBucketItems, globalBucketItems } from "@/db/schema";
import { desc, eq, ilike, or, and, sql, exists, isNull, gte, lte } from "drizzle-orm";
import FeedCard from "@/components/features/FeedCard";
import { mapToFeedItem } from "@/lib/mappers";
import { FeedItem } from "@/types/feed";
import { getUserFromCookies } from "@/lib/auth";

interface SearchResultProps {
  search: string;
  userAge?: number;
  startDate?: string | null;
  endDate?: string | null;
  location?: string;
}

export default async function SearchResults({
  search,
  userAge,
  startDate,
  endDate,
  location,
}: SearchResultProps) {
  const session = await getUserFromCookies();
  const userId = session?.userId;
  const searchTrimmed = search.trim();


 
  const parsedStartDate = startDate ? new Date(`${startDate}T00:00:00+02:00`) : undefined;
  const parsedEndDate = endDate ? new Date(`${endDate}T23:59:59+02:00`) : undefined;
  // Exact search - existing behavior
  

  const rows = await db.query.userBucketItems.findMany({
    where: (items) =>
      and(
        isNull(items.parentItemId),

        
        parsedStartDate ? gte(items.when, parsedStartDate) : undefined,
        parsedEndDate ? lte(items.when, parsedEndDate) : undefined,
        
        or(
          ilike(items.description, `%${search}%`),
          ilike(items.location, `%${search}%`),
          exists(
            db
              .select()
              .from(globalBucketItems)
              .where(
                and(
                  eq(globalBucketItems.id, items.itemId),
                  or(
                    ilike(globalBucketItems.title, `%${search}%`),
                    ilike(globalBucketItems.subcategory, `%${search}%`),
                    ilike(globalBucketItems.category, `%${search}%`),
                  ),
                ),
              ),
          ),
        ),
      ),
    orderBy: [desc(userBucketItems.createdAt)],
    with: {
      user: { with: { profile: true } },
      itemId: true,
      children: {
        with: {
          user: { with: { profile: true } },
        },
      },
    },
  });

  if (rows.length > 0) {
    const results: FeedItem[] = rows.map(mapToFeedItem);
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 md:grid md:grid-cols-2 md:max-w-none">
        {results.map((item) => (
          <FeedCard
            key={item.id}
            item={item}
            userAge={userAge}
            isOwner={item.userId === userId}
          />
        ))}
      </main>
    );
  }

  // Fuzzy search fallback - only if 0 exact matches
  // Progressive threshold: 0.35 → 0.25 → 0.20 → lower for short terms
  const thresholds = searchTrimmed.length <= 5 
    ? [0.35, 0.25, 0.20, 0.15, 0.10]
    : [0.35, 0.25, 0.20];
  let fuzzyResults: typeof rows = [];

  for (const threshold of thresholds) {
    const fuzzyRows = await db.query.userBucketItems.findMany({
      where: (items) =>
        and(
          isNull(items.parentItemId),

          // VIKTIGT: Vi måste lägga in datumfiltren här också!
          parsedStartDate ? gte(items.when, parsedStartDate) : undefined,
          parsedEndDate ? lte(items.when, parsedEndDate) : undefined,

          exists(
            db
              .select()
              .from(globalBucketItems)
              .where(
                and(
                  eq(globalBucketItems.id, items.itemId),
                  sql`similarity("global_bucket_items".title, ${searchTrimmed}) > ${threshold}
                  OR similarity("global_bucket_items".subcategory, ${searchTrimmed}) > ${threshold}
                  OR similarity("global_bucket_items".category, ${searchTrimmed}) > ${threshold}`
                ),
              ),
          ),
        ),
      orderBy: [desc(userBucketItems.createdAt)],
      with: {
        user: { with: { profile: true } },
        itemId: true,
        children: {
          with: {
            user: { with: { profile: true } },
          },
        },
      },
    });

    if (fuzzyRows.length > 0) {
      fuzzyResults = fuzzyRows;
      break;
    }
  }

  // Get unique item IDs from fuzzy results
  const fuzzyItemIds = new Set(fuzzyResults.map(r => r.itemId));
  
  // Fetch global bucket item titles for suggestions
  const globalItems = await db
    .select({ id: globalBucketItems.id, title: globalBucketItems.title, category: globalBucketItems.category })
    .from(globalBucketItems)
    .where(
      sql`similarity("global_bucket_items".title, ${searchTrimmed}) > 0.20
      OR similarity("global_bucket_items".subcategory, ${searchTrimmed}) > 0.20`
    )
    .limit(5);

  const suggestions = globalItems.map(g => g.title);

  // Render fuzzy results if any
  if (fuzzyResults.length > 0) {
    const results: FeedItem[] = fuzzyResults.map(mapToFeedItem);
    return (
      <div>
        <div className="px-4 py-4 mb-2 bg-white mx-4 rounded-xl mt-4">
          <p className="text-base font-medium" style={{ color: "var(--navy)" }}>
            Menade du: <span className="font-bold">{suggestions[0] || ""}</span>
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {suggestions.slice(0, 3).map((s, i) => (
              <a 
                key={i} 
                href={`?search=${encodeURIComponent(s)}`}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ backgroundColor: "var(--navy)", color: "white" }}
              >
                {s}
              </a>
            ))}
          </div>
        </div>
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 md:grid md:grid-cols-2 md:max-w-none">
          {results.map((item) => (
            <FeedCard
              key={item.id}
              item={item}
              userAge={userAge}
              isOwner={item.userId === userId}
            />
          ))}
        </main>
      </div>
    );
  }

  // No results at all
  return (
    <div className="px-4 mt-4">
      <div className="bg-white rounded-xl p-4">
        <p className="text-center text-base font-medium mb-4" style={{ color: "var(--navy)" }}>
          Inga resultat för &quot;{search}&quot;
        </p>
        {suggestions.length > 0 && (
          <div>
            <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
              Menade du:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.slice(0, 3).map((s, i) => (
                <a 
                  key={i} 
                  href={`?search=${encodeURIComponent(s)}`}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{ backgroundColor: "var(--navy)", color: "white" }}
                >
                  {s}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}