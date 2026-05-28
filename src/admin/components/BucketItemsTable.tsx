"use client";

import Link from "next/link";
import { Pencil, Trash2, User, Package, MapPin } from "lucide-react";
import { useState } from "react";
import type { AdminBucketItem } from "@/admin/services/bucket-items";

interface BucketItemsTableProps {
  items: AdminBucketItem[];
  onDelete: (id: string) => void;
}

export default function BucketItemsTable({ items, onDelete }: BucketItemsTableProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <>
      {/* Mobile: card layout */}
      <div className="sm:hidden space-y-3">
        {items.length === 0 && (
          <p className="text-center py-8 text-sm" style={{ color: "var(--muted)" }}>
            Inga bucket-objekt hittades
          </p>
        )}
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="font-semibold text-sm" style={{ color: "var(--navy)" }}>
                  {item.itemTitle ?? "—"}
                </span>
                <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: "var(--muted)" }}>
                  <User size={10} />
                  {item.userName ?? "okänd"}
                  {item.location && (
                    <>
                      <span className="mx-0.5">·</span>
                      <MapPin size={10} />
                      {item.location}
                    </>
                  )}
                </p>
              </div>
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium shrink-0"
                style={{
                  backgroundColor:
                    item.status === "active" ? "var(--sage-light)" :
                    item.status === "matched" ? "#FFF3E0" :
                    "#F0F0F0",
                  color:
                    item.status === "active" ? "var(--sage)" :
                    item.status === "matched" ? "#F69E33" :
                    "var(--muted)",
                }}
              >
                {item.status === "active" ? "Aktiv" :
                 item.status === "matched" ? "Matchad" :
                 item.status ?? "—"}
              </span>
            </div>
            {item.description && (
              <p className="text-xs mb-2 line-clamp-2" style={{ color: "var(--muted)" }}>
                {item.description}
              </p>
            )}
            <div className="flex items-center gap-1.5 flex-wrap mb-3">
              {item.minPeople && (
                <span className="text-xs rounded-full px-2 py-0.5 font-medium bg-gray-100" style={{ color: "var(--navy)" }}>
                  {item.minPeople}{item.maxPeople ? `–${item.maxPeople}` : "+"} pers
                </span>
              )}
              {item.minAge && (
                <span className="text-xs rounded-full px-2 py-0.5 font-medium bg-gray-100" style={{ color: "var(--navy)" }}>
                  {item.minAge}{item.maxAge ? `–${item.maxAge}` : "+"} år
                </span>
              )}
              {item.gender && item.gender !== "all" && (
                <span className="text-xs rounded-full px-2 py-0.5 font-medium bg-gray-100" style={{ color: "var(--navy)" }}>
                  {item.gender === "male" ? "Man" : item.gender === "female" ? "Kvinna" : "Icke-binär"}
                </span>
              )}
              {item.when && (
                <span className="text-xs rounded-full px-2 py-0.5 font-medium bg-gray-100" style={{ color: "var(--navy)" }}>
                  {new Date(item.when).toLocaleDateString("sv-SE")}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={`/admin/bucket-items/${item.id}/edit`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-blue-50"
                style={{ color: "var(--blue)", backgroundColor: "var(--blue-pale)" }}
              >
                <Pencil size={12} />
                Redigera
              </Link>
              <button
                onClick={() => setConfirmId(confirmId === item.id ? null : item.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-red-50 cursor-pointer"
                style={{ color: "#FF383C", backgroundColor: "#FFF0F0" }}
              >
                <Trash2 size={12} />
                Ta bort
              </button>
            </div>
            {confirmId === item.id && (
              <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100">
                <span className="text-xs" style={{ color: "var(--muted)" }}>Är du säker?</span>
                <button
                  onClick={() => { onDelete(item.id); setConfirmId(null); }}
                  className="px-3 py-1 rounded-lg text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: "#FF383C" }}
                >
                  Ja, ta bort
                </button>
                <button
                  onClick={() => setConfirmId(null)}
                  className="px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer"
                  style={{ color: "var(--muted)", borderColor: "var(--muted)" }}
                >
                  Avbryt
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden sm:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  <Package size={14} className="inline mr-1" />
                  Aktivitet
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  <User size={14} className="inline mr-1" />
                  Användare
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Status
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Plats
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Skapad
                </th>
                <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Åtgärder
                </th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center" style={{ color: "var(--muted)" }}>
                    Inga bucket-objekt hittades
                  </td>
                </tr>
              )}
              {items.map((item) => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-medium" style={{ color: "var(--navy)" }}>
                      {item.itemTitle ?? "—"}
                    </span>
                    {item.description && (
                      <p className="text-xs mt-0.5 line-clamp-1" style={{ color: "var(--muted)" }}>
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--navy)" }}>
                    {item.userName ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor:
                          item.status === "active" ? "var(--sage-light)" :
                          item.status === "matched" ? "#FFF3E0" :
                          "#F0F0F0",
                        color:
                          item.status === "active" ? "var(--sage)" :
                          item.status === "matched" ? "#F69E33" :
                          "var(--muted)",
                      }}
                    >
                      {item.status === "active" ? "Aktiv" :
                       item.status === "matched" ? "Matchad" :
                       item.status ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {item.location || "—"}
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("sv-SE")
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/bucket-items/${item.id}/edit`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-blue-50"
                        style={{ color: "var(--blue)" }}
                      >
                        <Pencil size={13} />
                        Redigera
                      </Link>
                      <button
                        onClick={() => setConfirmId(confirmId === item.id ? null : item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-red-50 cursor-pointer"
                        style={{ color: "#FF383C" }}
                      >
                        <Trash2 size={13} />
                        Ta bort
                      </button>
                    </div>
                    {confirmId === item.id && (
                      <div className="mt-2 flex items-center justify-end gap-2">
                        <span className="text-xs" style={{ color: "var(--muted)" }}>Är du säker?</span>
                        <button
                          onClick={() => { onDelete(item.id); setConfirmId(null); }}
                          className="px-3 py-1 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer"
                          style={{ backgroundColor: "#FF383C" }}
                        >
                          Ja, ta bort
                        </button>
                        <button
                          onClick={() => setConfirmId(null)}
                          className="px-3 py-1 rounded-lg text-xs font-semibold transition-colors border cursor-pointer"
                          style={{ color: "var(--muted)", borderColor: "var(--muted)" }}
                        >
                          Avbryt
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
