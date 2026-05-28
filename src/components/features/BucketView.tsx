"use client";

import { useState } from "react";
import Link from "next/link";
import FeedCard from "./FeedCard";
import { FeedItem } from "@/types/feed";

interface BucketViewProps {
  activeItems: FeedItem[];
  bookmarkedItems: FeedItem[];
  userAge?: number | null;
  initialTab?: "active" | "saved";
}

function EmptyBucket({ tab }: { tab: "active" | "saved" }) {
  return (
    <div className="flex flex-col items-center justify-center px-8 pt-20 gap-4 text-center">
      <div
        className="w-24 h-24 rounded-2xl flex items-center justify-center mb-2"
        style={{ backgroundColor: "var(--blue-pale)" }}
      >
        <svg
          width="44"
          height="44"
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Handle */}
          <path
            d="M15 10 C15 5, 29 5, 29 10"
            stroke="#4A7AAB"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Rim */}
          <path
            d="M8 13h28"
            stroke="#4A7AAB"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Body */}
          <path
            d="M10 13 L12.5 36 H31.5 L34 13"
            stroke="#4A7AAB"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
      <h2
        className="text-xl font-bold"
        style={{ color: "var(--navy)", fontFamily: "var(--font-playfair)" }}
      >
        Din bucket är tom
      </h2>
      <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
        {tab === "active"
          ? "Lägg till aktiviteter du vill göra – vi matchar dig med folk som vill samma."
          : "Bokmärk aktiviteter du vill spara till senare."}
      </p>
      {tab === "active" && (
        <Link
          href="/explore"
          className="mt-2 px-8 py-4 rounded-2xl text-white font-semibold text-base cursor-pointer transition-all border border-navy hover:bg-white hover:text-navy"
          style={{ backgroundColor: "var(--navy)" }}
        >
          Utforska aktiviteter
        </Link>
      )}
    </div>
  );
}

export default function BucketView({
  activeItems,
  bookmarkedItems,
  userAge,
  initialTab = "active",
}: BucketViewProps) {
  const [tab, setTab] = useState<"active" | "saved">(initialTab);

  const hostingItems = activeItems.filter((item) => !item.isGuest);
  const joiningItems = activeItems.filter((item) => item.isGuest);

  return (
    <div className="flex flex-col">
      {/* Tabs */}
      <div className="mb-4 flex bg-gray-100 p-1 rounded-full">
        <button
          onClick={() => setTab("active")}
          className="flex-1 py-2 rounded-full text-sm font-medium transition-all cursor-pointer"
          style={
            tab === "active"
              ? {
                  backgroundColor: "white",
                  color: "var(--navy)",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }
              : { color: "var(--muted)" }
          }
        >
          Aktiva
        </button>
        <button
          onClick={() => setTab("saved")}
          className="flex-1 py-2 rounded-full text-sm font-medium transition-all cursor-pointer"
          style={
            tab === "saved"
              ? {
                  backgroundColor: "white",
                  color: "var(--navy)",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }
              : { color: "var(--muted)" }
          }
        >
          Bokmärkta
        </button>
      </div>

      {/* Aktiva */}
      {tab === "active" &&
        (activeItems.length === 0 ? (
          <EmptyBucket tab="active" />
        ) : (
          <div className="flex flex-col gap-8 md:grid md:grid-cols-2 md:gap-6">
            {hostingItems.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2
                  className="text-xs font-bold tracking-widest uppercase px-1"
                  style={{ color: "var(--muted)" }}
                >
                  Anordnar
                </h2>
                {hostingItems.map((item) => (
                  <FeedCard
                    key={item.id}
                    item={item}
                    showDelete={true}
                    userAge={userAge}
                  />
                ))}
              </div>
            )}
            {joiningItems.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2
                  className="text-xs font-bold tracking-widest uppercase px-1"
                  style={{ color: "var(--muted)" }}
                >
                  Joinar
                </h2>
                {joiningItems.map((item) => (
                  <FeedCard
                    key={item.id}
                    item={item}
                    showDelete={true}
                    userAge={userAge}
                  />
                ))}
              </div>
            )}
          </div>
        ))}

      {/* Bokmärkta */}
      {tab === "saved" &&
        (bookmarkedItems.length === 0 ? (
          <EmptyBucket tab="saved" />
        ) : (
          <div className="flex flex-col gap-4">
            {bookmarkedItems.map((item) => (
              <FeedCard
                key={item.id}
                item={item}
                showDelete={false}
                userAge={userAge}
              />
            ))}
          </div>
        ))}
    </div>
  );
}
