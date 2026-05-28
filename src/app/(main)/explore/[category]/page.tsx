import { db } from "@/db";
import { globalBucketItems } from "@/db/schema";
import { ilike } from "drizzle-orm";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { CATEGORY_META } from "@/lib/category-meta";
import BackButton from "@/components/features/BackButton";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const meta = CATEGORY_META[decoded];

  const rows = await db
    .select({
      subcategory: globalBucketItems.subcategory,
      icon: globalBucketItems.icon,
      title: globalBucketItems.title,
    })
    .from(globalBucketItems)
    .where(ilike(globalBucketItems.category, decoded));

  const subcategoryMap: Record<string, { icon: string; titles: string[] }> = {};
  for (const row of rows) {
    if (!row.subcategory) continue;
    if (!subcategoryMap[row.subcategory]) {
      subcategoryMap[row.subcategory] = { icon: row.icon ?? "✨", titles: [] };
    }
    if (row.title) subcategoryMap[row.subcategory].titles.push(row.title);
  }

  const subcategories = Object.entries(subcategoryMap);

  return (
    <main className="min-h-screen bg-cream pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <BackButton />
        <div>
          <h1 className="text-2xl font-bold text-navy flex items-center gap-2">
            {meta?.image ? (
              <Image src={meta.image} alt={decoded} width={28} height={28} />
            ) : (
              meta?.emoji
            )} {decoded}
          </h1>
          {meta?.subtitle && (
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              {meta.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Subcategory list card */}
      <div className="mx-4 bg-white rounded-2xl overflow-hidden shadow-sm">
        {subcategories.map(([sub, { icon, titles }], index) => (
          <Link
            key={sub}
            href={`/explore/${encodeURIComponent(decoded)}/${encodeURIComponent(sub)}`}
            className={`flex items-center gap-3 px-4 py-4 ${
              index < subcategories.length - 1 ? "border-b border-gray-100" : ""
            }`}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
              style={{ backgroundColor: "var(--blue-pale)" }}
            >
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-navy text-sm">{sub}</p>
              <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                {titles.slice(0, 3).join(", ")}...
              </p>
            </div>
            <ChevronRight
              size={18}
              style={{ color: "var(--muted)" }}
              strokeWidth={1.5}
              className="shrink-0"
            />
          </Link>
        ))}
      </div>
    </main>
  );
}
