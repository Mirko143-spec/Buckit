"use client";

import Link from "next/link";
import { Pencil, Trash2, Tag, FolderOpen, Hash } from "lucide-react";
import { useState } from "react";
import type { AdminEvent } from "@/admin/services/events";

interface EventsTableProps {
  events: AdminEvent[];
  onDelete: (id: string) => void;
}

export default function EventsTable({ events, onDelete }: EventsTableProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <>
      {/* Mobile: card layout */}
      <div className="sm:hidden space-y-3">
        {events.length === 0 && (
          <p className="text-center py-8 text-sm" style={{ color: "var(--muted)" }}>
            Inga events hittades
          </p>
        )}
        {events.map((event) => (
          <div key={event.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              {event.icon && <span className="text-lg">{event.icon}</span>}
              <span className="font-semibold text-sm" style={{ color: "var(--navy)" }}>
                {event.title}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {event.category && (
                <span className="text-xs rounded-full px-2.5 py-0.5 font-medium" style={{ backgroundColor: "var(--blue-pale)", color: "var(--blue)" }}>
                  {event.category}
                </span>
              )}
              {event.subcategory && (
                <span className="text-xs rounded-full px-2.5 py-0.5 font-medium" style={{ backgroundColor: "var(--sage-light)", color: "var(--sage)" }}>
                  {event.subcategory}
                </span>
              )}
              <span className="text-xs rounded-full px-2.5 py-0.5 font-medium bg-gray-100" style={{ color: "var(--muted)" }}>
                Nivå {event.level}
              </span>
            </div>
            <code className="text-xs px-2 py-0.5 rounded block mb-3 w-fit" style={{ backgroundColor: "var(--blue-pale)", color: "var(--blue)" }}>
              {event.slug}
            </code>
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/events/${event.id}/edit`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-blue-50"
                style={{ color: "var(--blue)", backgroundColor: "var(--blue-pale)" }}
              >
                <Pencil size={12} />
                Redigera
              </Link>
              <button
                onClick={() => setConfirmId(confirmId === event.id ? null : event.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-red-50 cursor-pointer"
                style={{ color: "#FF383C", backgroundColor: "#FFF0F0" }}
              >
                <Trash2 size={12} />
                Ta bort
              </button>
            </div>
            {confirmId === event.id && (
              <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100">
                <span className="text-xs" style={{ color: "var(--muted)" }}>Är du säker?</span>
                <button
                  onClick={() => { onDelete(event.id); setConfirmId(null); }}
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
                  <Tag size={14} className="inline mr-1" />
                  Titel
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Slug
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  <FolderOpen size={14} className="inline mr-1" />
                  Kategori
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Subkategori
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  <Hash size={14} className="inline mr-1" />
                  Nivå
                </th>
                <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Åtgärder
                </th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center" style={{ color: "var(--muted)" }}>
                    Inga events hittades
                  </td>
                </tr>
              )}
              {events.map((event) => (
                <tr key={event.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {event.icon && <span className="text-lg">{event.icon}</span>}
                      <span className="font-medium" style={{ color: "var(--navy)" }}>
                        {event.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <code className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: "var(--blue-pale)", color: "var(--blue)" }}>
                      {event.slug}
                    </code>
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {event.category ?? "—"}
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {event.subcategory ?? "—"}
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {event.level}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/events/${event.id}/edit`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-blue-50"
                        style={{ color: "var(--blue)" }}
                      >
                        <Pencil size={13} />
                        Redigera
                      </Link>
                      <button
                        onClick={() => setConfirmId(confirmId === event.id ? null : event.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-red-50 cursor-pointer"
                        style={{ color: "#FF383C" }}
                      >
                        <Trash2 size={13} />
                        Ta bort
                      </button>
                    </div>
                    {confirmId === event.id && (
                      <div className="mt-2 flex items-center justify-end gap-2">
                        <span className="text-xs" style={{ color: "var(--muted)" }}>Är du säker?</span>
                        <button
                          onClick={() => { onDelete(event.id); setConfirmId(null); }}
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
