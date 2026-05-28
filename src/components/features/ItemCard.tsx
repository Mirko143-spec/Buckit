"use client";

import Link from "next/link";

interface ItemCardProps {
  activity: {
    id: string;
    title: string;
    icon: string | null;
  };
  inBucket?: boolean;
}

export default function ItemCard({
  activity,
  inBucket = false,
}: ItemCardProps) {
  return (
    <div className="flex items-center justify-between px-4 py-4 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ backgroundColor: "var(--blue-pale)" }}
        >
          {activity.icon ?? "✨"}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-navy text-sm">{activity.title}</p>
          {inBucket && (
            <p className="text-xs mt-0.5" style={{ color: "#4A7AAB" }}>
              I din bucket
            </p>
          )}
        </div>
      </div>
      {inBucket ? (
        <span
          className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium"
          style={{ backgroundColor: "var(--blue-pale)", color: "var(--muted)" }}
        >
          Lagd i Bucket
        </span>
      ) : (
        <Link
          href={`/activity/new?itemId=${activity.id}&title=${encodeURIComponent(activity.title)}`}
          className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium cursor-pointer"
          style={{ backgroundColor: "#4A7AAB", color: "white" }}
        >
          + Bucket
        </Link>
      )}
    </div>
  );
}
