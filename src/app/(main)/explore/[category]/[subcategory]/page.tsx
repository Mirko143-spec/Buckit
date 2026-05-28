import { db } from "@/db";
import { globalBucketItems, userBucketItems } from "@/db/schema";
import { and, ilike, eq } from "drizzle-orm";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { getUserProfile } from "@/lib/user";
import ItemCard from "@/components/features/ItemCard";
import BackButton from "@/components/features/BackButton";

interface PageProps {
  params: Promise<{
    category: string;
    subcategory: string;
  }>;
}

const imageMap: Record<string, string> = {
  dryck: "/images/dryck_free.png",
  fika: "/images/fika_free.png",
  mat: "/images/mat_free.png",
  chill: "/images/chill_free.png",
  racketsport: "/images/racketsport_free.png",
  lagsport: "/images/lagsport-free.png",
  precision: "/images/precision_free.png",
  "ute & äventyr": "/images/ute_och_äventyr_free.png",
  "musik & scen": "/images/musik_&_scen.jpg",
  "live-sport": "/images/live_sport_free.png",
  "film & konst": "/images/film_konst_free.png",
  nöje: "/images/nöje_free.png"

};

export default async function ActivitiesPage({ params }: PageProps) {
  const { category, subcategory } = await params;
  const decodedCategory = decodeURIComponent(category);
  const decodedSubcategory = decodeURIComponent(subcategory);

  const [activities, user] = await Promise.all([
    db
      .select({
        id: globalBucketItems.id,
        title: globalBucketItems.title,
        icon: globalBucketItems.icon,
      })
      .from(globalBucketItems)
      .where(
        and(
          ilike(globalBucketItems.category, decodedCategory),
          ilike(globalBucketItems.subcategory, decodedSubcategory),
        ),
      ),
    getUserProfile(),
  ]);

  const inBucketSet = new Set<string>();
  if (user?.userId) {
    const bucketRows = await db
      .select({ itemId: userBucketItems.itemId })
      .from(userBucketItems)
      .where(eq(userBucketItems.userId, user.userId));
    bucketRows.forEach((r) => inBucketSet.add(r.itemId));
  }

  const heroEmoji = activities[0]?.icon ?? "✨";

  const subcategoryKey = decodedSubcategory.toLowerCase().trim();
  const heroImage = imageMap[subcategoryKey];

  return (
    <main className="min-h-screen bg-cream pb-24">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-3">
        <BackButton />
        <h1 className="font-bold text-navy tracking-wide uppercase">
          {decodedSubcategory}
        </h1>
        <Link
          href="/explore"
          className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
          style={{ backgroundColor: "#1C2E420F" }}
        >
          <X size={18} style={{ color: "var(--navy)" }} strokeWidth={2} />
        </Link>
      </div>

      {/* Hero */}
      <div
        className="mx-4 rounded-2xl h-40 flex items-center justify-center mb-4 overflow-hidden relative shadow-sm border border-slate-100"
        style={{ backgroundColor: "var(--blue-pale)" }}
      >
        {heroImage ? (
          <Image 
          src={heroImage}
          alt={decodedCategory}
          fill
          priority
          className="object-contain"
          />
        ) : (
        <span className="text-6xl">{heroEmoji}</span>
        )}
      </div>

      {/* Activities list card */}
      <div className="mx-4 bg-white rounded-2xl overflow-hidden shadow-sm">
        {activities.map((activity, index) => (
          <div
            key={activity.id}
            className={
              index < activities.length - 1 ? "border-b border-gray-100" : ""
            }
          >
            <ItemCard
              activity={activity}
              inBucket={inBucketSet.has(activity.id)}
            />
          </div>
        ))}
      </div>
    </main>
  );
}
