import { getUserFromCookies } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  userProfiles,
  userBucketItems,
  globalBucketItems,
  userIcons,
  userRelevanceScores,
} from "@/db/schema";
import { eq, count, desc } from "drizzle-orm";
import UserProfile from "@/components/features/UserProfile";
import NotificationBell from "@/components/features/notifications/NotificationBell";

export const dynamic = "force-dynamic";

export default async function UserProfilePage() {
  const currentUser = await getUserFromCookies();

  if (!currentUser) redirect("/login");

  const userId = currentUser.userId;

  const [profile, activityRows, iconRows, interestRows] = await Promise.all([
    db.query.userProfiles.findFirst({ where: eq(userProfiles.userId, userId) }),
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

  console.log("interestRows:", interestRows);

  if (!profile) redirect("/profile/setup");

  if (!profile.onboardingCompleted) redirect("/onboarding");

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
        <header className="flex items-center justify-between px-5 pt-6 pb-4">
          <h1
            className="text-3xl font-bold text-navy"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Profil
          </h1>
          <NotificationBell />
        </header>

        <UserProfile
          name={profile.nickname ?? "Användare"}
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
          isOwnProfile={true}
        />
      </div>
    </main>
  );
}
