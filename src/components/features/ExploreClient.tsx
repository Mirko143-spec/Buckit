"use client";

import { useState } from "react";
import Link from "next/link";

interface ExploreClientProps {
    categoriesMap: Record<string, string[]>;
}

export default function ExploreClient({ categoriesMap }: ExploreClientProps) {
    const categories = Object.keys(categoriesMap);
    const [activeCategory, setActiveCategory] = useState<string>(categories[0] ?? "");

    const subcategories = activeCategory ? (categoriesMap[activeCategory] ?? []) : [];

    return (
        <div className="flex flex-col">
            {/* Header med X-knapp */}
            <div className="flex items-center justify-end px-4 py-3 border-b">
                <Link href="/" className="text-lg font-medium leading-none">
                    ✕
                </Link>
            </div>

            {/* Huvudkategori-tabbar */}
            <div className="flex overflow-x-auto border-b">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`shrink-0 px-4 py-3 text-sm whitespace-nowrap transition-all ${
                            activeCategory === cat
                                ? "border-b-2 border-black font-medium -mb-px"
                                : "text-gray-600"
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Subkategori-grid */}
            <div className="grid grid-cols-2 border-l border-t">
                {subcategories.map((sub) => (
                    <Link
                        key={sub}
                        href={`/explore/${activeCategory.toLowerCase()}/${sub.toLowerCase()}`}
                        className="border-r border-b"
                    >
                        <div className="aspect-square bg-gray-100 flex items-center justify-center">
                            <span className="text-gray-400 text-sm">IMG</span>
                        </div>
                        <div className="flex items-center justify-between px-3 py-2">
                            <span className="text-xs font-bold uppercase tracking-wide">{sub}</span>
                            <span className="text-gray-500">&gt;</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}