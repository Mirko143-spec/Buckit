"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SubCategory } from "../../db/enums";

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
};

const CATEGORIES = Object.values(SubCategory);

export default function OnboardingClient({ userId }: { userId: string }) {
  const [selected, setSelected] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const toggle = (item: SubCategory) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await fetch("/api/onboarding/complete", { method: "POST" });
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (selected.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, selectedInterests: selected }),
      });
      if (res.ok) {
        await fetch("/api/onboarding/complete", { method: "POST" });
        router.push("/");
      }
    } catch (error) {
      console.error("Failed to save onboarding:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="h-screen max-w-6xl self-center flex flex-col px-5 pt-10 pb-8"
      style={{ backgroundColor: "var(--cream)" }}
    >
      <div className="bg-white h-9/10 flex flex-col px-5 pt-10 pb-8 w-full rounded-2xl shadow-lg">
        <div className="flex-1">
          <h1
            className="text-3xl font-bold mb-2"
            style={{ color: "var(--navy)", fontFamily: "var(--font-playfair)" }}
          >
            Vad gillar du?
          </h1>
          <p className="text-sm mb-8" style={{ color: "var(--muted)" }}>
            Välj det som intresserar dig.
          </p>

          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map((cat) => {
              const isSelected = selected.includes(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggle(cat)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-md font-medium transition-all cursor-pointer"
                  style={
                    isSelected
                      ? {
                          backgroundColor: "#EBF1F7",
                          color: "#4A7AAB",
                          border: "1px solid #4A7AAB",
                        }
                      : {
                          backgroundColor: "#FFFFFF",
                          color: "var(--navy)",
                          border: "1px solid rgba(28, 46, 66, 0.16)",
                        }
                  }
                >
                  <span>{INTEREST_EMOJI[cat] ?? "✨"}</span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6">
          <button
            onClick={handleComplete}
            disabled={selected.length === 0 || loading}
            className="w-full py-4 rounded-2xl text-white font-semibold text-base disabled:opacity-40 cursor-pointer transition-all border border-[#4A7AAB] bg-[#4A7AAB] hover:bg-white hover:text-[#4A7AAB]"
          >
            {loading ? "Sparar..." : "Fortsätt"}
          </button>
          <button
            onClick={handleSkip}
            disabled={loading}
            className="w-full py-4 rounded-2xl font-semibold text-base cursor-pointer transition-all disabled:opacity-40 border border-[#4A7AAB] text-navy bg-white hover:bg-[#4A7AAB] hover:text-white"
          >
            Hoppa över
          </button>
        </div>
      </div>
    </div>
  );
}
