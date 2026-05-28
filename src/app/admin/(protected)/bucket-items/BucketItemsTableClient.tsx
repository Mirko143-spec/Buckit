"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import BucketItemsTable from "@/admin/components/BucketItemsTable";
import type { AdminBucketItem } from "@/admin/services/bucket-items";

export default function BucketItemsTableClient({ items }: { items: AdminBucketItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      const q = search.toLowerCase();
      if (q) {
        const matchTitle = i.itemTitle?.toLowerCase().includes(q) ?? false;
        const matchDesc = i.description?.toLowerCase().includes(q) ?? false;
        const matchLocation = i.location?.toLowerCase().includes(q) ?? false;
        const matchUser = i.userName?.toLowerCase().includes(q) ?? false;
        if (!matchTitle && !matchDesc && !matchLocation && !matchUser) return false;
      }
      if (statusFilter && i.status !== statusFilter) return false;
      if (genderFilter && i.gender !== genderFilter) return false;
      return true;
    });
  }, [items, search, statusFilter, genderFilter]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/bucket-items/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  };

  const hasActiveFilters = statusFilter || genderFilter || search;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sök aktivitet, beskrivning, plats..."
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

      <div className={`${showFilters ? "flex" : "hidden"} sm:flex flex-col sm:flex-row gap-3 mb-4`}>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
        >
          <option value="">Alla statusar</option>
          <option value="active">Aktiv</option>
          <option value="matched">Matchad</option>
          <option value="expired">Utgången</option>
        </select>
        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
        >
          <option value="">Alla kön</option>
          <option value="all">Blandat</option>
          <option value="male">Man</option>
          <option value="female">Kvinna</option>
          <option value="non_binary">Icke-binär</option>
        </select>
        {hasActiveFilters && (
          <button
            onClick={() => { setSearch(""); setStatusFilter(""); setGenderFilter(""); }}
            className="text-sm font-medium px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
            style={{ color: "var(--muted)" }}
          >
            Rensa filter
          </button>
        )}
      </div>

      <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>
        Visar {filtered.length} av {items.length} bucket-objekt
      </p>
      <BucketItemsTable items={filtered} onDelete={handleDelete} />
    </div>
  );
}
