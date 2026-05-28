"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Settings } from "lucide-react";

const INTEREST_EMOJI: Record<string, string> = {
  Dryck: "🍺",
  Mat: "🍽️",
  Fika: "☕",
  Chill: "😌",
  Racketsport: "🎾",
  Lagidrott: "⚽",
  Precision: "🎯",
  "Ute & Äventyr": "🥾",
  "Musik & Scen": "🎵",
  "Film & Konst": "🎬",
  Nöje: "🎉",
  "Live-sport": "🏆",
  Livsåskådning: "🧘",
  Hänga: "🤝",
  "Sport & Motion": "🏃",
  "Event & Kultur": "🎭",
};

const BADGE_EMOJI: Record<string, string> = {
  palitlig: "✓",
  bra_lagspelare: "★",
  socialt_aktiv: "🤝",
};

const CATEGORY_LABELS: Record<string, string> = {
  Hänga: "Hänga",
  "Sport & Motion": "Sport",
  "Event & Kultur": "Event",
};

interface UserProfileProps {
  name: string;
  location: string;
  age: number;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: Date;
  totalActivities: number;
  byCategoryCount: Record<string, number>;
  badges: { type: string; description: string }[];
  interests: string[];
  isOwnProfile?: boolean;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatMemberSince(date: Date) {
  return new Intl.DateTimeFormat("sv-SE", {
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export default function UserProfile({
  name,
  location,
  age,
  bio,
  avatarUrl,
  createdAt,
  totalActivities,
  byCategoryCount,
  badges,
  interests,
  isOwnProfile = false,
}: UserProfileProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    router.push("/login");
  };

  const topCategories = Object.entries(byCategoryCount)
    .filter(([cat]) => CATEGORY_LABELS[cat])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);

  const topInterests = interests.filter(
    (slug) => !Object.keys(CATEGORY_LABELS).includes(slug),
  );

  function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return (
    <div className="px-4 md:px-0 flex flex-col gap-4">
      {/* Profile header */}
      <div className="md:bg-white md:min-h-172 md:rounded-2xl md:shadow-sm md:p-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
            style={avatarUrl ? {} : { backgroundColor: "var(--navy)" }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              getInitials(name)
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p
              className="font-bold text-lg leading-tight"
              style={{ color: "var(--navy)" }}
            >
              {name}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
              {age} år · {location} · Sedan {formatMemberSince(createdAt)}
            </p>
            {bio && (
              <p className="text-xs mt-1" style={{ color: "var(--blue)" }}>
                &ldquo;{bio}&rdquo;
              </p>
            )}
          </div>

          {/* Settings */}
          {isOwnProfile && (
            <Link href="/profile/setup" className="flex-shrink-0">
              <Settings
                size={22}
                style={{ color: "var(--navy)" }}
                strokeWidth={1.5}
              />
            </Link>
          )}
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <span
                key={badge.type}
                className="text-xs font-medium rounded-full px-3 py-1.5 border"
                style={{
                  borderColor: "#D0E8D0",
                  backgroundColor: "#F0F9F0",
                  color: "#3A7A3A",
                }}
              >
                {BADGE_EMOJI[badge.type] ?? "✓"} {badge.description}
              </span>
            ))}
          </div>
        )}

        <div className="hidden md:block border-t border-gray-100" />

        {/* Aktiviteter gjorda */}
        <div className="bg-white rounded-2xl p-5 shadow-sm md:bg-transparent md:shadow-none md:rounded-none md:p-0">
          <p
            className="text-xs font-bold tracking-widest uppercase mb-4"
            style={{ color: "var(--muted)" }}
          >
            Aktiviteter 
          </p>
          <div className="flex justify-around text-center">
            <div>
              <p
                className="text-2xl font-bold"
                style={{ color: "var(--navy)" }}
              >
                {totalActivities}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Totalt
              </p>
            </div>
            {topCategories.map(([cat, cnt]) => (
              <div key={cat}>
                <p
                  className="text-2xl font-bold"
                  style={{ color: "var(--navy)" }}
                >
                  {cnt}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  {CATEGORY_LABELS[cat]}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:block border-t border-gray-100" />

        {/* Intressen */}
        {topInterests.length > 0 ? (
          <div className="bg-white rounded-2xl p-5 shadow-sm md:bg-transparent md:shadow-none md:rounded-none md:p-0 md:mb-4">
            <p
              className="text-xs font-bold tracking-widest uppercase mb-4"
              style={{ color: "var(--muted)" }}
            >
              Intressen
            </p>
            <div className="flex flex-wrap gap-2">
              {topInterests.map((slug) => (
                <span
                  key={slug}
                  className="text-sm rounded-full px-3 py-1.5 font-medium"
                  style={{
                    backgroundColor: "var(--blue-pale)",
                    color: "var(--navy)",
                  }}
                >
                  {INTEREST_EMOJI[capitalize(slug)] ?? "✨"} {capitalize(slug)}
                </span>
              ))}
            </div>
          </div>
        ) : isOwnProfile ? (
          <Link
            href="/onboarding"
            className="flex items-center justify-center gap-2 w-full md:w-8/12 md:self-center rounded-2xl py-4 font-semibold text-sm border"
            style={{
              color: "var(--navy)",
              borderColor: "var(--blue-light)",
              backgroundColor: "var(--blue-pale)",
            }}
          >
            <Sparkles size={16} />
            Lägg till dina intressen
          </Link>
        ) : null}

        {/* Logga ut */}
        {isOwnProfile && (
          <button
            onClick={handleLogout}
            className="w-full md:w-8/12 md:self-center bg-transparent rounded-xl py-4 font-semibold text-base cursor-pointer border border-[#F2E0E0] text-[#FF383C] transition-colors hover:bg-[#FF383C] hover:text-white hover:border-[#FF383C]"
          >
            Logga ut
          </button>
        )}
      </div>
    </div>
  );
}
