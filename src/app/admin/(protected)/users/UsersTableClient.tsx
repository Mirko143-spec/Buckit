"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import UsersTable from "@/admin/components/UsersTable";
import type { AdminUser } from "@/admin/services/users";

export default function UsersTableClient({ users }: { users: AdminUser[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase();
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) {
        return false;
      }
      if (genderFilter && u.profile?.gender !== genderFilter) return false;
      const age = u.profile?.age;
      if (minAge && (age === null || age === undefined || age < Number(minAge))) return false;
      if (maxAge && (age === null || age === undefined || age > Number(maxAge))) return false;
      return true;
    });
  }, [users, search, genderFilter, minAge, maxAge]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  };

  const handleToggleStatus = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) router.refresh();
  };

  const handleConfirmEmail = async (id: string) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailConfirmed: true }),
    });
    if (res.ok) router.refresh();
  };

  const hasActiveFilters = genderFilter || minAge || maxAge || search;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sök namn eller e-post..."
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
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
        >
          <option value="">Alla kön</option>
          <option value="male">Man</option>
          <option value="female">Kvinna</option>
          <option value="non_binary">Icke-binär</option>
        </select>
        <input
          type="number"
          value={minAge}
          onChange={(e) => setMinAge(e.target.value)}
          placeholder="Min ålder"
          className="w-full sm:w-24 px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
          min={0}
        />
        <input
          type="number"
          value={maxAge}
          onChange={(e) => setMaxAge(e.target.value)}
          placeholder="Max ålder"
          className="w-full sm:w-24 px-3 py-2 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
          style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "white" }}
          min={0}
        />
        {hasActiveFilters && (
          <button
            onClick={() => { setSearch(""); setGenderFilter(""); setMinAge(""); setMaxAge(""); }}
            className="text-sm font-medium px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
            style={{ color: "var(--muted)" }}
          >
            Rensa filter
          </button>
        )}
      </div>

      <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>
        Visar {filtered.length} av {users.length} användare
      </p>
      <UsersTable users={filtered} onDelete={handleDelete} onToggleStatus={handleToggleStatus} onConfirmEmail={handleConfirmEmail} />
    </div>
  );
}
