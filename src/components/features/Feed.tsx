import { db } from "@/db";
import { userBucketItems, userRelevanceScores } from "@/db/schema";
import {
  asc,
  gte,
  lte,
  isNull,
  isNotNull,
  ne,
  eq,
  and,
  or,
  inArray,
} from "drizzle-orm";
import FeedCard from "@/components/features/FeedCard";
import { mapToFeedItem } from "@/lib/mappers";
import { FeedItem } from "@/types/feed";
import { getUserFromCookies } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface FeedProps {
  cat?: string;
  minAge?: number;
  maxAge?: number;
  gender?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  userAge?: number;
  userGender?: string;
  userLocation?: string;
}

export default async function Feed({
  cat,
  minAge,
  maxAge,
  gender,
  location,
  startDate,
  endDate,
  userAge,
  userGender,
}: FeedProps) {
  const session = await getUserFromCookies();
  const userId = session?.userId;
  const now = new Date();

  const joinedSet = new Set<string>();
  if (userId) {
    const joined = await db
      .select({ parentItemId: userBucketItems.parentItemId })
      .from(userBucketItems)
      .where(
        and(
          eq(userBucketItems.userId, userId),
          isNotNull(userBucketItems.parentItemId),
        ),
      );
    joined.forEach((r) => {
      if (r.parentItemId) joinedSet.add(r.parentItemId);
    });
  }

  const userScores = userId
    ? await db.query.userRelevanceScores.findMany({
        where: eq(userRelevanceScores.userId, userId),
      })
    : [];

  const scoreMap = new Map(userScores.map((s) => [s.tagSlug, s.score]));

  // === TIDSZON FIX FÖR FEEDEN ===
  const parsedStartDate = startDate ? new Date(`${startDate}T00:00:00+02:00`) : undefined;
  const parsedEndDate = endDate ? new Date(`${endDate}T23:59:59+02:00`) : undefined;

  const conditions = [
    isNull(userBucketItems.parentItemId),
    
    // Använd now bara om användaren INTE har valt ett eget startDate
    ...(parsedStartDate 
      ? [gte(userBucketItems.when, parsedStartDate)] 
      : [gte(userBucketItems.when, now)]),
      
    ne(userBucketItems.status, "expired"),
    ...(location ? [eq(userBucketItems.location, location)] : []),
    ...(parsedEndDate ? [lte(userBucketItems.when, parsedEndDate)] : []),
    
    ...(userAge !== undefined
      ? [
          lte(userBucketItems.minAge, userAge),
          or(
            isNull(userBucketItems.maxAge),
            gte(userBucketItems.maxAge, userAge),
          ),
        ]
      : []),
    ...(userGender
      ? [
          or(
            eq(userBucketItems.gender, "all"),
            eq(
              userBucketItems.gender,
              userGender.toLowerCase() as
                | "all"
                | "male"
                | "female"
                | "non_binary",
            ),
          ),
        ]
      : []),
    ...(minAge !== undefined && maxAge !== undefined
      ? [
          lte(userBucketItems.minAge, maxAge),
          or(
            isNull(userBucketItems.maxAge),
            gte(userBucketItems.maxAge, minAge),
          ),
        ]
      : []),
    ...(gender && !gender.includes("all")
      ? [
          inArray(
            userBucketItems.gender,
            gender.split(",") as ("all" | "male" | "female" | "non_binary")[],
          ),
        ]
      : []),
  ];

  const rows = await db.query.userBucketItems.findMany({
    where: and(...conditions),
    orderBy: [asc(userBucketItems.when)],
    limit: 50,
    with: {
      user: { with: { profile: true } },
      itemId: true,
      children: { with: { user: { with: { profile: true } } } },
      ...(userId
        ? {
            bookmarks: {
              where: (bm, { eq }) => eq(bm.userId, userId),
              limit: 1,
            },
          }
        : {}),
    },
  });

  let feedData: FeedItem[] = rows.map(mapToFeedItem);

  // --- FILTERING ---

  feedData = feedData.filter((item) => {
    if (
      item.maxPeople !== null &&
      item.participants &&
      item.participants.length + 1 >= item.maxPeople
    ) {
      return false;
    }
    return true;
  });

  // category: kolumnen sitter på globalBucketItems (JOIN), filtreras i JS tills vidare
  if (cat === "Live") {
    feedData = feedData.filter((item) => {
      const activityDate = new Date(item.when);
      const twoHoursBefore = new Date(
        activityDate.getTime() - 2 * 60 * 60 * 1000,
      );
      return now >= twoHoursBefore && now <= activityDate;
    });
  } else if (cat) {
    feedData = feedData.filter((item) => item.category === cat);
  }

  // endpoint that returns events sorted by the user’s score
  if (userId) {
    feedData.sort((a, b) => {
      const scoreA = scoreMap.get(a.category) || 0;
      const scoreB = scoreMap.get(b.category) || 0;
      const dateA = a.when ? new Date(a.when).getTime() : Infinity;
      const dateB = b.when ? new Date(b.when).getTime() : Infinity;
      // Sortera på poäng (högst först), vid lika poäng på datum (tidigast först)
      return scoreB !== scoreA ? scoreB - scoreA : dateA - dateB;
    });
  }

  return (
    <div className="flex flex-col gap-3 px-4 pb-4 md:grid md:grid-cols-2 md:gap-4">
      {feedData.map((item) => (
        <FeedCard
          key={item.id}
          item={item}
          userAge={userAge}
          isJoined={joinedSet.has(item.id)}
          isOwner={item.userId === userId}
        />
      ))}
    </div>
  );
}