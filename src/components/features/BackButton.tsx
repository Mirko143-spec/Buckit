"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface BackButtonProps {
  label?: string;
  href?: string;
  className?: string;
}

export default function BackButton({ label, href, className }: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if (href) router.push(href);
    else router.back();
  };

  return (
    <button
      onClick={handleClick}
      className={label
        ? `flex items-center gap-2 text-xl font-semibold text-navy cursor-pointer ${className ?? ""}`
        : `w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${className ?? ""}`}
      style={label ? undefined : { backgroundColor: "#1C2E420F" }}
    >
      <ChevronLeft size={label ? 24 : 20} className="text-navy" strokeWidth={2} />
      {label && label}
    </button>
  );
}
