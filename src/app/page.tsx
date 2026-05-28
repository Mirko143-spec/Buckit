import { Suspense } from "react";
import Feed from "@/components/features/Feed";
import SearchBar from "@/components/features/SearchBar";
import SearchResults from "@/components/features/SearchResults";
import CategoryTabs from "@/components/features/CategoryTabs";
import SearchFilter from "@/components/features/SearchFilter";
import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";
import FABButton from "@/components/features/FABButton";
import NotificationBell from "@/components/features/notifications/NotificationBell";
import { getUserProfile } from "@/lib/user";
import { db } from "@/db";
import { globalBucketItems } from "@/db/schema";
import { isNotNull } from "drizzle-orm";
import { decayUserRelevance } from "@/lib/relevance";

export const revalidate = 0;

interface HomePageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    minAge?: string;
    maxAge?: string;
    gender?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [user] = await Promise.all([
    getUserProfile(),
    db
      .select({
        id: globalBucketItems.id,
        title: globalBucketItems.title,
        category: globalBucketItems.category,
        icon: globalBucketItems.icon,
      })
      .from(globalBucketItems)
      .where(isNotNull(globalBucketItems.category)),
  ]);

  if (user?.userId) {
    // Vi awaitar inte nödvändigtvis om vi vill att sidan ska ladda snabbt,
    // men 'await' är säkrast för att undvika databas-race-conditions.
    await decayUserRelevance(user.userId);
  }
  const { search, category, minAge, maxAge, gender, location, startDate, endDate } =
    await searchParams;

  return (
    <>
      <Sidebar />
      <main className="min-h-screen bg-cream pb-44 md:ml-52">
        {/* Header */}
        <div className="max-w-6xl mx-auto">
          <header className="flex items-center justify-between px-5 pt-6 pb-3">
            <h1
              className="text-3xl font-bold text-navy"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Väggen
            </h1>
            <NotificationBell />
          </header>

          {/* Search bar */}
          <div className="px-4 pb-2">
            <div
              className="flex items-center bg-white px-4 py-2.5 shadow-sm gap-2"
              style={{ borderRadius: "12px" }}
            >
              <svg
                className="w-4 h-4 text-muted flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                />
              </svg>
              <div className="flex-1">
                <SearchBar />
              </div>
              <Suspense fallback={null}>
                <SearchFilter
                  userAge={user?.age ? Number(user.age) : undefined}
                />
              </Suspense>
            </div>
          </div>

          {/* Category tabs */}
          <Suspense fallback={<div className="h-12" />}>
            <CategoryTabs />
          </Suspense>

          {/* Feed */}
          <div>
            {search ? (
          <SearchResults 
  search={search} 
  userAge={user?.age ? Number(user.age) : undefined} 
  startDate={startDate} 
  endDate={endDate} 
/>
            ) : (
              <Feed
                cat={category}
                minAge={minAge ? Number(minAge) : undefined}
                maxAge={maxAge ? Number(maxAge) : undefined}
                gender={gender}
                location={location}
                startDate={startDate}
                endDate={endDate}
                userAge={user?.age ? Number(user.age) : undefined}
                userGender={user?.gender ? user.gender : undefined}
                userLocation={user?.location ? user.location : undefined}
              />
            )}
          </div>

          <FABButton />

          <BottomNav />
        </div>
      </main>
    </>
  );
}
