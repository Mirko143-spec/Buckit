"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Users, Calendar, LogOut, Archive, Bug, History, X, Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Användare", icon: Users },
  { href: "/admin/events", label: "Events", icon: Calendar },
  { href: "/admin/bucket-items", label: "Bucket-objekt", icon: Archive },
  { href: "/admin/tests", label: "Tester", icon: Bug },
  { href: "/admin/search-settings", label: "Sök inställningar", icon: Search },
  { href: "/admin/logs", label: "Loggar", icon: History },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item: typeof navItems[number]) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href + "/") || pathname === item.href;
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const nav = (
    <nav className="flex-1 p-4 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
              active ? "text-white" : "hover:bg-gray-50"
            )}
            style={
              active
                ? { backgroundColor: "var(--blue)", color: "white" }
                : { color: "var(--muted)" }
            }
          >
            <Icon size={18} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-gray-100 shadow-sm cursor-pointer"
        style={{ color: "var(--navy)" }}
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-200 lg:relative lg:translate-x-0 lg:min-h-screen",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
              style={{ backgroundColor: "var(--navy)" }}
            >
              B
            </div>
            <span
              className="text-lg font-bold"
              style={{
                color: "var(--navy)",
                fontFamily: "var(--font-playfair)",
              }}
            >
              Admin
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden cursor-pointer"
            style={{ color: "var(--muted)" }}
          >
            <X size={20} />
          </button>
        </div>

        {nav}

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium w-full transition-colors hover:bg-red-50 cursor-pointer"
            style={{ color: "#FF383C" }}
          >
            <LogOut size={18} />
            Logga ut
          </button>
        </div>
      </aside>
    </>
  );
}
