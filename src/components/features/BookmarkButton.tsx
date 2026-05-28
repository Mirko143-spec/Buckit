"use client";

import { useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { toggleBookmark } from "@/lib/actions/my-bucket-actions";
import { toast } from "sonner";
import { refreshNotifications } from "@/lib/notifications/refresh";

interface BookmarkButtonProps {
  itemId: string;
  initialSaved?: boolean;
  showBackground?: boolean;
  isOwner?: boolean;
}

export default function BookmarkButton({
  itemId,
  initialSaved = false,
  showBackground = false,
  isOwner = false,
}: BookmarkButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [isPending, startTransition] = useTransition();

  if (isOwner) return null;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      const result = await toggleBookmark(itemId);
      if (result.error) {
        toast.error(
          typeof result.error === "string" ? result.error : "Något gick fel",
        );
      } else {
        setSaved(result.isBookmarked ?? !saved);
        // Bookmarking creates a notification server-side — tell the bell to refetch.
        if (result.isBookmarked) refreshNotifications();
      }
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`flex items-center justify-center cursor-pointer disabled:opacity-50 ${showBackground ? "w-10 h-10 rounded-full" : ""}`}
      style={showBackground ? { backgroundColor: "#1C2E420F" } : {}}
    >
      <Bookmark
        size={18}
        strokeWidth={1.5}
        style={{
          color: saved ? "var(--blue)" : "var(--navy)",
          fill: saved ? "var(--blue)" : "transparent",
        }}
      />
    </button>
  );
}
