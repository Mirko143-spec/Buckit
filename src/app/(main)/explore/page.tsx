import Link from "next/link";
import Image from "next/image";
import NotificationBell from "@/components/features/notifications/NotificationBell";
import { db } from "@/db";
import { globalBucketItems, userBucketItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import SearchBar from "@/components/features/SearchBar";
import ItemCard from "@/components/features/ItemCard";
import { CATEGORY_META } from "@/lib/category-meta";
import { getUserProfile } from "@/lib/user";
import { searchActivities } from "@/lib/search";

export const dynamic = "force-dynamic";

const categories = [
  {
    label: "Hänga",
    color: "var(--navy)",
    href: `/explore/${encodeURIComponent("Hänga")}`,
  },
  {
    label: "Sport & Motion",
    color: "var(--blue)",
    href: `/explore/${encodeURIComponent("Sport & Motion")}`,
  },
  {
    label: "Event & Kultur",
    color: "var(--sage)",
    href: `/explore/${encodeURIComponent("Event & Kultur")}`,
  },
  {
    label: "Live nu",
    emoji: "⚡",
    subtitle: "Inom 120 min",
    color: "#C4858D",
    href: "/?category=Live",
  },
].map((c) => ({
  ...c,
  emoji: c.emoji ?? CATEGORY_META[c.label]?.emoji ?? "✨",
  subtitle: c.subtitle ?? CATEGORY_META[c.label]?.subtitle ?? "",
  image: CATEGORY_META[c.label]?.image,
  imageSize: CATEGORY_META[c.label]?.imageSize,
}));

interface Props {
  searchParams: Promise<{ search?: string }>;
}

export default async function ExplorePage({ searchParams }: Props) {
  const { search } = await searchParams;

  let results: { id: string; title: string; icon: string | null }[] = [];
  let suggestions: {
    title: string;
    category: string | null;
    subcategory: string | null;
  }[] = [];
  const inBucketSet = new Set<string>();

  if (search) {
    const [user, searchResult] = await Promise.all([
      getUserProfile(),
      searchActivities(search),
    ]);

    results = searchResult.results.map((r) => ({
      id: r.id,
      title: r.title,
      icon: r.icon,
    }));
    suggestions = searchResult.suggestions;

    if (user?.userId) {
      const bucketRows = await db
        .select({ itemId: userBucketItems.itemId })
        .from(userBucketItems)
        .where(eq(userBucketItems.userId, user.userId));
      bucketRows.forEach((r) => inBucketSet.add(r.itemId));
    }
  }

  return (
    <main className="min-h-screen bg-cream pb-24">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between px-5 pt-6 pb-3">
          <h1
            className="text-3xl font-bold text-navy"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Utforska
          </h1>
          <NotificationBell />
        </header>

        {/* Search bar */}
        <div className="px-4 pb-5">
          <div
            className="flex items-center bg-white px-4 py-2.5 shadow-sm gap-2"
            style={{ borderRadius: "12px" }}
          >
            <svg
              className="w-4 h-4 shrink-0"
              style={{ color: "var(--muted)" }}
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
              <SearchBar initialSuggestions={suggestions} />
            </div>
          </div>
        </div>

        {search ? (
          /* Search results */
          <div className="mx-4 bg-white rounded-2xl overflow-hidden shadow-sm">
            {results.length === 0 ? (
              <div className="px-4 py-6">
                <p
                  className="text-center text-sm mb-4"
                  style={{ color: "var(--muted)" }}
                >
                  Inga aktiviteter hittades för &ldquo;{search}&rdquo;
                </p>
                {suggestions.length > 0 && (
                  <div className="mt-2 pt-4 border-t border-gray-100">
                    <p
                      className="text-base font-medium mb-3"
                      style={{ color: "var(--navy)" }}
                    >
                      Menade du:{" "}
                      <span className="font-bold">{suggestions[0].title}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((s, i) => (
                        <Link
                          key={i}
                          href={`?search=${encodeURIComponent(s.title)}`}
                          className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                          style={{
                            backgroundColor: "var(--navy)",
                            color: "white",
                          }}
                        >
                          {s.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              results.map((activity, index) => (
                <div
                  key={activity.id}
                  className={
                    index < results.length - 1 ? "border-b border-gray-100" : ""
                  }
                >
                  <ItemCard
                    activity={activity}
                    inBucket={inBucketSet.has(activity.id)}
                  />
                </div>
              ))
            )}
          </div>
        ) : (
          /* Category grid */
          <div className="grid grid-cols-2 gap-3 px-4">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className="relative rounded-2xl overflow-hidden aspect-square md:aspect-2/1 flex flex-col justify-end p-4 md:p-6"
                style={{ backgroundColor: cat.color }}
              >
                {cat.image ? (
                  <Image src={cat.image} alt={cat.label} width={cat.imageSize?.width ?? 250} height={cat.imageSize?.height ?? 250} className="mb-2" />
                ) : (
                  <span className="text-5xl mb-2">{cat.emoji}</span>
                )}
                <p className="text-white font-bold text-base leading-tight">
                  {cat.label}
                </p>
                <p className="text-white/70 text-xs mt-0.5">{cat.subtitle}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
