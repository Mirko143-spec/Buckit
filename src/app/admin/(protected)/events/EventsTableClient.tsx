"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import EventsTable from "@/admin/components/EventsTable";
import type { AdminEvent } from "@/admin/services/events";
import { Category, SubCategory } from "@/db/enums";

const CATEGORY_SUBS: Record<string, string[]> = {
  [Category.HANG]: [SubCategory.DRYCK, SubCategory.MAT, SubCategory.FIKA, SubCategory.CHILL],
  [Category.SPORT]: [SubCategory.RACKETSPORT, SubCategory.LAGIDROTT, SubCategory.PRECISION, SubCategory.UTE_AVENTYR],
  [Category.EVENT]: [SubCategory.MUSIK_SCEN, SubCategory.FILM_KONST, SubCategory.NOJE, SubCategory.LIVE_SPORT],
};

export default function EventsTableClient({ events }: { events: AdminEvent[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subcategoryFilter, setSubcategoryFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const availableSubs = categoryFilter ? CATEGORY_SUBS[categoryFilter] ?? [] : Object.values(SubCategory);

  const filtered = useMemo(() => {
    return events.filter((e) => {
      const q = search.toLowerCase();
      if (q && !e.title.toLowerCase().includes(q) && !e.slug.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter && e.category !== categoryFilter) return false;
      if (subcategoryFilter && e.subcategory !== subcategoryFilter) return false;
      return true;
    });
  }, [events, search, categoryFilter, subcategoryFilter]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  };

  const hasActiveFilters = categoryFilter || subcategoryFilter || search;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sök titel eller slug..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
            style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border cursor-pointer"
          style={{
            borderColor: hasActiveFilters ? "var(--blue)" : "var(--sand)",
            backgroundColor: hasActiveFilters ? "var(--blue-pale)" : "white",
            color: hasActiveFilters ? "var(--blue)" : "var(--muted)",
          }}
        >
          {showFilters ? <X size={18} /> : <SlidersHorizontal size={18} />}
        </button>
      </div>

      {/* Filters: hidden on mobile by default, toggled by button */}
      <div className={`${showFilters ? "flex" : "hidden"} sm:flex flex-col sm:flex-row gap-3 mb-4`}>
        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setSubcategoryFilter(""); }}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
        >
          <option value="">Alla kategorier</option>
          {Object.values(Category).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select
          value={subcategoryFilter}
          onChange={(e) => setSubcategoryFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
        >
          <option value="">Alla subkategorier</option>
          {availableSubs.map((sub) => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
        {hasActiveFilters && (
          <button
            onClick={() => { setSearch(""); setCategoryFilter(""); setSubcategoryFilter(""); }}
            className="text-sm font-medium px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
            style={{ color: "var(--muted)" }}
          >
            Rensa filter
          </button>
        )}
      </div>

      <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>
        Visar {filtered.length} av {events.length} events
      </p>
      <EventsTable events={filtered} onDelete={handleDelete} />
    </div>
  );
}
