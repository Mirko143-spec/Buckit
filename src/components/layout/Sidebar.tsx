"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BuckitLogo } from "@/components/ui/BuckitLogo";

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { label: "Utforska", href: "/explore" },
    { label: "Väggen", href: "/" },
    { label: "Bucket", href: "/bucket" },
    { label: "Profil", href: "/profile" },
  ];

  return (
    <aside className="hidden md:flex fixed top-0 left-0 h-full w-52 flex-col z-50 bg-sand">
      <div className="px-6 pt-8 pb-5">
        <Link href="/" className="cursor-pointer">
          <BuckitLogo className="w-42"/>
        </Link>
      </div>
      <div className="mx-6 border-t border-navy/20 mb-4" />

      <nav className="flex flex-col gap-2 flex-1">
        {navItems.map((item) => (
          <div key={item.href} className="flex items-center">
            <div
              className={`w-1 h-full rounded-full mr-3 shrink-0 ${isActive(item.href) ? "bg-blue" : "bg-transparent"}`}
            />
            <Link
              href={item.href}
              className={`py-2.5 px-3 rounded-xl text-sm font-semibold transition-colors flex-1 ${isActive(item.href) ? "bg-navy/8 text-navy" : "text-navy font-normal hover:bg-navy/10"}`}
            >
              {item.label}
            </Link>
          </div>
        ))}
      </nav>

      <div className="px-3 pb-6 mx-6 border-t border-navy/20 pt-4">
        <Link
          href="/activity/new"
          className="w-full flex items-center justify-center py-3 rounded-xl text-sm font-semibold text-white bg-blue border border-blue cursor-pointer transition-all hover:bg-white hover:text-blue"
        >
          + Ny aktivitet
        </Link>
      </div>
    </aside>
  );
}
