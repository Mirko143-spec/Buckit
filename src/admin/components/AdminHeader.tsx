"use client";

import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/users": "Användare",
  "/admin/users/create": "Skapa användare",
  "/admin/events": "Events",
  "/admin/events/create": "Skapa event",
  "/admin/bucket-items": "Bucket-objekt",
};

export default function AdminHeader() {
  const pathname = usePathname();

  const title =
    pageTitles[pathname] ??
    (pathname.includes("/users/")
      ? "Redigera användare"
      : pathname.includes("/events/")
        ? "Redigera event"
        : pathname.includes("/bucket-items/")
          ? "Redigera bucket-objekt"
          : "Admin");

  const isEdit = pathname.includes("/edit");

  return (
    <header
      className="h-16 border-b border-gray-100 flex items-center px-6 pl-16 lg:pl-6"
      style={{ backgroundColor: "var(--cream)" }}
    >
      <h1
        className="text-xl font-bold"
        style={{
          color: "var(--navy)",
          fontFamily: "var(--font-playfair)",
        }}
      >
        {title}
        {isEdit && (
          <span className="text-sm font-normal ml-2" style={{ color: "var(--muted)", fontFamily: "var(--font-roboto)" }}>
            (Redigera)
          </span>
        )}
      </h1>
    </header>
  );
}
