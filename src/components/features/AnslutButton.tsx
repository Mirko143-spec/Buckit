"use client";

import { useState, useTransition } from "react";
import { joinActivityFromFeed } from "@/lib/actions/bucket";
import { deleteBucketItem } from "@/lib/actions/my-bucket-actions";
import { toast } from "sonner";

interface AnslutButtonProps {
  activityId: string;
  accentColor: string;
  userAge?: number | null;
  title?: string;
  variant?: "card" | "detail";
  isJoined?: boolean;
}

export default function AnslutButton({
  activityId,
  accentColor,
  userAge,
  title,
  variant = "detail",
  isJoined = false,
}: AnslutButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [hovered, setHovered] = useState(false);
  const [joined, setJoined] = useState(isJoined);

  const handleClick = () => {
    if (!userAge) {
      window.location.href = "/login";
      return;
    }

    if (joined) {
      // Ta bort — lämnar aktiviteten
      startTransition(async () => {
        try {
          const result = await deleteBucketItem(activityId);
          if (!result?.error) {
            setJoined(false);
            toast.success("Du har lämnat aktiviteten.");
          } else {
            toast.error(result.error);
          }
        } catch {
          toast.error("Något gick fel, försök igen senare");
        }
      });
    } else {
      // Anslut
      startTransition(async () => {
        try {
          const result = await joinActivityFromFeed(activityId);
          if (result.success) {
            setJoined(true);
            toast.success(
              title
                ? `Yehaa! ${title} tillagd i din bucket`
                : "Aktivitet tillagd i din bucket!",
            );
          } else {
            toast.error(result.error || "Kunde inte lägga till aktivitet");
          }
        } catch {
          toast.error("Något gick fel, försök igen senare");
        }
      });
    }
  };

  // Label baserat på state och hover
  function getLabel() {
    if (isPending) return "...";
    if (joined) return hovered ? "Ta bort" : "Ansluten";
    return "Anslut";
  }

  if (variant === "card") {
    return (
      <button
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        disabled={isPending}
        className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-50 flex-shrink-0 cursor-pointer"
        style={
          joined
            ? hovered
              ? { backgroundColor: "var(--red-soft, #fde8e8)", color: "var(--red, #dc2626)" }
              : { backgroundColor: "var(--blue-pale)", color: "var(--muted)" }
            : { backgroundColor: accentColor, color: "white" }
        }
      >
        {getLabel()}
      </button>
    );
  }

  return (
    <div className="fixed bottom-16 left-0 right-0 p-4 bg-cream md:static md:bottom-0 md:bg-transparent md:p-0">
      <button
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        disabled={isPending}
        className="w-full py-4 rounded-2xl text-base font-semibold transition-all hover:opacity-80 disabled:opacity-50 cursor-pointer"
        style={
          joined
            ? hovered
              ? { backgroundColor: "#fde8e8", color: "#dc2626" }
              : { backgroundColor: "var(--blue-pale)", color: "var(--muted)" }
            : { backgroundColor: accentColor, color: "white" }
        }
      >
        {getLabel()}
      </button>
    </div>
  );
}
