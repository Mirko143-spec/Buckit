"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { getCategoryColors } from "@/lib/category-colors";

const tabs = [
  { label: "Alla", value: null },
  { label: "Hänga", value: "Hänga" },
  { label: "Sport", value: "Sport & Motion" },
  { label: "Event", value: "Event & Kultur" },
  { label: "Live", value: "Live" },
];

export default function CategoryTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category");

  const handleTab = (value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("category", value);
    } else {
      params.delete("category");
    }
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => {
        const isActive =
          tab.value === null ? !activeCategory : activeCategory === tab.value;
        return (
          <button
            key={tab.label}
            onClick={() => handleTab(tab.value)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer border-[1.5px] ${
              isActive
                ? "text-white hover:bg-white hover:border-current"
                : "bg-white border-[#1C2E4229] text-muted hover:bg-gray-200 hover:text-navy hover:border-gray-400"
            }`}
            style={isActive ? { backgroundColor: getCategoryColors(tab.value).accent, borderColor: getCategoryColors(tab.value).accent } : {}}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
