"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Search, Clipboard, User } from "lucide-react";

const ACTIVE_COLOR = "#4A7AAB";

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex items-center justify-around px-2 py-3 z-50 md:hidden">
      <Link
        href="/explore"
        className="flex flex-col items-center gap-1 cursor-pointer transition-all"
        style={{ color: isActive("/explore") ? ACTIVE_COLOR : "var(--muted)" }}
      >
        <Search size={24} strokeWidth={1.5} />
        <span className="text-xs font-medium">Utforska</span>
      </Link>

      <Link
        href="/"
        className="flex flex-col items-center gap-1 cursor-pointer transition-all"
        style={{ color: isActive("/") ? ACTIVE_COLOR : "var(--muted)" }}
      >
        <LayoutGrid size={24} strokeWidth={1.5} />
        <span className="text-xs font-medium">Väggen</span>
      </Link>

      <Link
        href="/bucket"
        className="flex flex-col items-center gap-1 cursor-pointer transition-all"
        style={{ color: isActive("/bucket") ? ACTIVE_COLOR : "var(--muted)" }}
      >
        <Clipboard size={24} strokeWidth={1.5} />
        <span className="text-xs font-medium">Bucket</span>
      </Link>

      <Link
        href="/profile"
        className="flex flex-col items-center gap-1 cursor-pointer transition-all"
        style={{ color: isActive("/profile") ? ACTIVE_COLOR : "var(--muted)" }}
      >
        <User size={24} strokeWidth={1.5} />
        <span className="text-xs font-medium">Profil</span>
      </Link>
    </nav>
  );
}
