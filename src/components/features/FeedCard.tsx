"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { FeedItem } from "@/types/feed";
import { getCategoryColors } from "@/lib/category-colors";
import BookmarkButton from "@/components/features/BookmarkButton";
import AnslutButton from "@/components/features/AnslutButton";
import { deleteBucketItem } from "@/lib/actions/my-bucket-actions";
import { format } from "date-fns";
import { sv } from "date-fns/locale";

interface FeedCardProps {
  item: FeedItem;
  userAge?: number | null;
  showDelete?: boolean;
  isJoined?: boolean;
  isOwner?: boolean;
}

const genderLabel: Record<FeedItem["gender"], string> = {
  all: "Alla",
  male: "Man",
  female: "Kvinna",
  "non-binary": "Endast kvinnor",
};

const AVATAR_COLORS = ["#4A7AAB", "#7A9E8A", "#C4858D", "#8B6BA8", "#E8A87C"];

export default function FeedCard({
  item,
  userAge,
  showDelete,
  isJoined,
  isOwner,
}: FeedCardProps) {
  const date = new Date(item.when);
  const hasTime = date.getHours() !== 0 || date.getMinutes() !== 0;
  const [showConfirm, setShowConfirm] = useState(false);

  const ageLabel = item.maxAge
    ? `${item.minAge}–${item.maxAge} år`
    : `${item.minAge}+ år`;

  const joinedCount = (item.participants?.length ?? 0) + 1;
  const totalSpots = item.maxPeople ?? (
    <span className="relative -top-px">∞</span>
  );
  const colors = getCategoryColors(item.category);

  const now = new Date();
  const twoHoursBefore = new Date(date.getTime() - 2 * 60 * 60 * 1000);
  const isLive = now >= twoHoursBefore && now <= date;

  const handleDelete = async () => {
    await deleteBucketItem(item.id);
    setShowConfirm(false);
  };

  const allPeople = [
    { id: "host", name: item.userName, avatarUrl: item.avatarUrl },
    ...(item.participants ?? []),
  ];
  const visible = allPeople.slice(0, 3);
  const overflow = allPeople.length - 3;

  return (
    <>
      <div
        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        style={{ borderLeft: `4px solid ${colors.accent}` }}
      >
        <Link href={`/activity/${item.id}`} className="block">
          {/* Top row */}
          <div className="flex items-center gap-3 px-4 pt-5 pb-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ backgroundColor: "var(--blue-pale)" }}
            >
              {item.icon}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-bold text-navy text-base leading-tight truncate">
                {item.title}
              </p>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                {item.userName} ·{" "}
                {item.when && (
                  <>
                    <span className="text-gray-500 text-xs">
                      {format(new Date(item.when), "PPP", { locale: sv })}
                    </span>
                    {hasTime && (
                      <>
                        <span> • </span>
                        <span>kl. {format(date, "HH:mm")}</span>
                      </>
                    )}
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <span
                className="text-sm font-medium"
                style={{ color: "var(--navy)" }}
              >
                {joinedCount}/{totalSpots}
              </span>
              {!showDelete && !isJoined && !isOwner && (
                <BookmarkButton
                  itemId={item.id}
                  initialSaved={item.isBookmarked ?? false}
                />
              )}
            </div>
          </div>

          {/* Ny matchning badge */}
          {item.status === "matched" && (
            <div className="px-4 pb-3">
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2.5 py-0.5"
                style={{ backgroundColor: "#F69E33", color: "#FFFFFF" }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full inline-block"
                  style={{ backgroundColor: "#FFFFFF" }}
                />
                Ny matchning
              </span>
            </div>
          )}

          {isLive && (
            <div className="px-4 pb-3">
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2.5 py-0.5 text-white"
                style={{ backgroundColor: "#C4858D" }}
              >
                <span className="w-1.5 h-1.5 rounded-full inline-block bg-white" />
                Live
              </span>
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-gray-100 mx-4" />
        </Link>

        {/* Bottom row */}
        <div className="flex items-center gap-2 px-4 py-4 flex-wrap">
          {/* Avatar stack */}
          <div className="flex -space-x-2 flex-shrink-0">
            {visible.map((p, i) =>
              p.avatarUrl ? (
                <Image
                  key={p.id}
                  src={p.avatarUrl}
                  alt={p.name}
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-full border-2 border-white object-cover"
                />
              ) : (
                <div
                  key={p.id}
                  className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                  style={{
                    backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
                  }}
                >
                  {p.name.charAt(0).toUpperCase()}
                </div>
              ),
            )}
            {overflow > 0 && (
              <div
                className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold bg-gray-200"
                style={{ color: "var(--muted)" }}
              >
                ...
              </div>
            )}
          </div>

          {/* Age pill */}
          <span
            className="text-xs rounded-full px-3 py-1 font-medium flex-shrink-0 bg-gray-100"
            style={{ color: "var(--navy)" }}
          >
            {ageLabel}
          </span>

          {/* Gender pill */}
          <span
            className="text-xs rounded-full px-3 py-1 font-medium flex-shrink-0 bg-gray-100"
            style={{ color: "var(--navy)" }}
          >
            {genderLabel[item.gender]}
          </span>

          {/* Location pill */}
          {item.location && (
            <span
              className="text-xs rounded-full px-3 py-1 font-medium flex-shrink-0 bg-gray-100 flex items-center gap-1"
              style={{ color: "var(--navy)" }}
            >
              <MapPin size={11} />
              {item.location}
            </span>
          )}

          <span
            className="text-xs rounded-full px-3 py-1 font-medium flex-shrink-0 bg-gray-100"
            style={{ color: "var(--navy)" }}
          >
            Min {item.minPeople} pers
          </span>

          <div className="flex-1" />

          {showDelete ? (
            <button
              onClick={() => setShowConfirm(true)}
              className={`flex-shrink-0 ml-auto px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer border-[#FF383C] hover:bg-[#FF383C] hover:text-white ${
                showConfirm
                  ? "bg-[#FF383C] text-white"
                  : "bg-white text-[#FF383C]"
              }`}
            >
              Ta bort
            </button>
          ) : isOwner ? (
            <span className="ml-auto px-4 py-1.5 rounded-full text-sm font-medium bg-blue-pale text-navy flex-shrink-0">
              Din aktivitet
            </span>
          ) : (
            <div className="ml-auto">
              <AnslutButton
                activityId={item.id}
                accentColor={colors.accent}
                userAge={userAge}
                title={item.title}
                variant="card"
                isJoined={isJoined}
              />
            </div>
          )}
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowConfirm(false)}
          />
          <div className="relative bg-white rounded-2xl px-6 py-8 w-full max-w-sm text-center shadow-xl">
            <h2
              className="text-lg font-bold mb-2"
              style={{
                color: "var(--navy)",
                fontFamily: "var(--font-playfair)",
              }}
            >
              Ta bort
            </h2>
            <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
              Är du säker på att du vill ta bort aktiviteten från din bucket?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-2xl text-sm font-semibold border cursor-pointer"
                style={{
                  borderColor: "#4A7AAB",
                  color: "#4A7AAB",
                  backgroundColor: "white",
                }}
              >
                Avbryt
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white cursor-pointer hover:text-white hover:[#4A7AAB]"
              >
                Ta bort
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
