import { notFound } from "next/navigation";
import { db } from "@/db";
import {
  users,
  userBucketItems,
  globalBucketItems,
  userIcons,
  userRelevanceScores,
  userProfiles,
} from "@/db/schema";
import { eq, count, desc } from "drizzle-orm";
import UserProfile from "@/components/features/UserProfile";
import BackButton from "@/components/features/BackButton";

interface Props {
  params: Promise<{ userId: string }>;
}

export default async function VisitProfilePage({ params }: Props) {
  const { userId } = await params;

  const [userRow, profile, activityRows, iconRows, interestRows] =
    await Promise.all([
      db.query.users.findFirst({
        where: eq(users.id, userId),
        with: { profile: true },
      }),
      db.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, userId),
      }),
      db
        .select({ category: globalBucketItems.category, count: count() })
        .from(userBucketItems)
        .leftJoin(
          globalBucketItems,
          eq(userBucketItems.itemId, globalBucketItems.id),
        )
        .where(eq(userBucketItems.userId, userId))
        .groupBy(globalBucketItems.category)
        .catch(() => []),
      db.query.userIcons
        .findMany({
          where: eq(userIcons.userId, userId),
          with: { icon: true },
        })
        .catch(() => []),
      db.query.userRelevanceScores
        .findMany({
          where: eq(userRelevanceScores.userId, userId),
          orderBy: [desc(userRelevanceScores.score)],
          limit: 6,
        })
        .catch(() => []),
    ]);

  if (!userRow || !profile) notFound();

  const totalActivities = activityRows.reduce(
    (sum, r) => sum + Number(r.count),
    0,
  );
  const byCategoryCount = activityRows.reduce<Record<string, number>>(
    (acc, r) => {
      if (r.category) acc[r.category] = Number(r.count);
      return acc;
    },
    {},
  );

  return (
    <main className="min-h-screen pb-24 bg-cream">
      <div className="max-w-6xl mx-auto px-4">
        <header className="flex items-center pt-6 pb-4">
          <BackButton />
        </header>

        <UserProfile
          name={profile.nickname ?? userRow.name}
          age={profile.age}
          location={profile.location}
          bio={profile.bio ?? null}
          avatarUrl={profile.avatarUrl ?? null}
          createdAt={profile.createdAt ?? new Date()}
          totalActivities={totalActivities}
          byCategoryCount={byCategoryCount}
          badges={iconRows.map((i) => ({
            type: i.iconType,
            description: i.icon?.iconDescription ?? i.iconType,
          }))}
          interests={interestRows.map((r) => r.tagSlug)}
        />
      </div>
    </main>
  );
}
