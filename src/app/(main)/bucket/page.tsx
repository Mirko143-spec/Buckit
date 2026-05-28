// src/app/(main)/bucket/page.tsx
import { db } from "@/db";
import { bookmarks, userBucketItems, users } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { getUserFromCookies } from "@/lib/auth";
import { mapToFeedItem } from "@/lib/mappers";
import { redirect } from "next/navigation";
import BucketView from "@/components/features/BucketView";
import NotificationBell from "@/components/features/notifications/NotificationBell";

export const dynamic = "force-dynamic";

export default async function MyBucketPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const session = await getUserFromCookies();

  if (!session?.userId) {
    redirect("/login");
  }

  const userId = session.userId;

  const userProfile = await db.query.users.findFirst({
    where: eq(users.id, userId),
    with: { profile: true },
  });

  const userAge = userProfile?.profile?.age;

  const [myItemsRows, myBookmarksRows] = await Promise.all([
    db.query.userBucketItems.findMany({
      where: eq(userBucketItems.userId, userId),
      orderBy: [asc(userBucketItems.when)],
      with: {
        itemId: true,
        user: { with: { profile: true } },
        children: {
          with: { user: { with: { profile: true } } },
        },
        parent: {
          with: {
            user: { with: { profile: true } },
            children: {
              with: { user: { with: { profile: true } } },
            },
          },
        },
      },
    }),

    db.query.bookmarks.findMany({
      where: eq(bookmarks.userId, userId),
      with: {
        bucketItem: {
          with: {
            itemId: true, // För ikonen/bilden
            user: {
              with: {
                profile: {
                  columns: {
                    nickname: true, // För att skriva "Sara"
                    avatarUrl: true, // För cirkeln med "SA"
                  },
                },
              },
            },
            // HÄR ÄR OPTIMERINGEN:
            children: {
              columns: {
                id: true, // Vi hämtar BARA id:n för att kunna köra .length
              },
              // Vi skippar user -> profile helt här!
            },
          },
        },
      },
    }),
  ]);

  const activeItems = myItemsRows.map(mapToFeedItem);

  const bookmarkedItems = myBookmarksRows.map((b) => ({
    ...mapToFeedItem(b.bucketItem),
    isBookmarked: true,
  }));

  return (
    <main
      className="min-h-screen pb-24"
      style={{ backgroundColor: "var(--cream)" }}
    >
      <div className="max-w-6xl mx-auto px-4">
        <header className="flex items-center justify-between pt-6 pb-3">
          <h1
            className="text-3xl font-bold text-navy"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Bucket
          </h1>
          <NotificationBell />
        </header>

        <BucketView
          activeItems={activeItems}
          bookmarkedItems={bookmarkedItems}
          userAge={userAge}
          initialTab={tab === "saved" ? "saved" : "active"}
        />
      </div>
    </main>
  );
}
