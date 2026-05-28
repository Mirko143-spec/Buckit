"use client";

import Link from "next/link";

export default function FABButton() {
  return (
    <Link
      href="/activity/new"
      className="fixed bottom-24 right-5 w-14 h-14 rounded-full text-white flex items-center justify-center shadow-lg z-40 text-2xl leading-none md:hidden bg-blue"
    >
      +
    </Link>
  );
}
