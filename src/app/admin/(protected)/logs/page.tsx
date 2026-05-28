"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronRight, ChevronLeft, ChevronRight as ArrowRight, Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { type DateRange } from "react-day-picker";

interface Log {
  id: string;
  userId: string | null;
  adminId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: Record<string, unknown> | null;
  createdAt: string | null;
  userName: string | null;
}

const ACTION_GROUPS = [
  { label: "Alla", value: "", actions: [] },
  { label: "Admin", value: "ADMIN", actions: ["ADMIN_LOGIN", "ADMIN_LOGOUT"] },
  { label: "Användare", value: "USER", actions: ["CREATE_USER", "UPDATE_USER", "DELETE_USER"] },
  { label: "Bucket", value: "BUCKET", actions: ["CREATE_BUCKET_ITEM", "UPDATE_BUCKET_ITEM", "DELETE_BUCKET_ITEM", "BOOKMARK", "UNBOOKMARK", "JOIN_BUCKET_ITEM"] },
];

const ACTION_COLORS: Record<string, { bg: string; text: string }> = {
  ADMIN: { bg: "rgba(59, 130, 246, 0.15)", text: "#3b82f6" },
  USER: { bg: "rgba(34, 197, 94, 0.15)", text: "#22c55e" },
  EVENT: { bg: "rgba(249, 115, 22, 0.15)", text: "#f97316" },
  BUCKET: { bg: "rgba(168, 85, 247, 0.15)", text: "#a855f7" },
};

function getActionColor(action: string) {
  if (action.startsWith("ADMIN")) return ACTION_COLORS.ADMIN;
  if (action.startsWith("CREATE_USER") || action.startsWith("UPDATE_USER") || action.startsWith("DELETE_USER")) return ACTION_COLORS.USER;
  if (action.startsWith("CREATE_EVENT") || action.startsWith("UPDATE_EVENT") || action.startsWith("DELETE_EVENT")) return ACTION_COLORS.EVENT;
  return ACTION_COLORS.BUCKET;
}

function formatAction(action: string): string {
  const map: Record<string, string> = {
    CREATE_USER: "Skapa användare",
    UPDATE_USER: "Uppdatera användare",
    DELETE_USER: "Radera användare",
    CREATE_BUCKET_ITEM: "Skapa bucket-objekt",
    UPDATE_BUCKET_ITEM: "Uppdatera bucket-objekt",
    DELETE_BUCKET_ITEM: "Radera bucket-objekt",
    BOOKMARK: "Bokmärka",
    UNBOOKMARK: "Ta bort bokmärke",
    JOIN_BUCKET_ITEM: "Gå med i aktivitet",
    ADMIN_LOGIN: "Admin inloggning",
    ADMIN_LOGOUT: "Admin utloggning",
  };
  return map[action] || action;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleString("sv-SE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toLocalDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDateRange(start: Date | undefined, end: Date | undefined): string {
  if (!start && !end) return "Välj datum";
  if (start && end) return `${start.toLocaleDateString("sv-SE")} → ${end.toLocaleDateString("sv-SE")}`;
  if (start) return `Från ${start.toLocaleDateString("sv-SE")}`;
  if (end) return `Till ${end.toLocaleDateString("sv-SE")}`;
  return "Välj datum";
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [groupFilter, setGroupFilter] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [showCalendar, setShowCalendar] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const limit = 20;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: String(limit), offset: String(page * limit) });
      if (groupFilter) {
        const group = ACTION_GROUPS.find(g => g.value === groupFilter);
        if (group && group.actions.length > 0) params.set("action", group.actions.join(","));
      }
      if (dateRange?.from) params.set("startDate", toLocalDateStr(dateRange.from));
      if (dateRange?.to) params.set("endDate", toLocalDateStr(dateRange.to));
      const res = await fetch(`/api/admin/logs?${params}`);
      const data = await res.json();
      if (data.logs) setLogs(data.logs);
      if (data.total !== undefined) setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLogs(); }, [page, groupFilter, dateRange?.from, dateRange?.to]);

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: "var(--navy)", fontFamily: "var(--font-playfair)" }}>Aktivitetslogg</h1>
          <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{total} händelser</p>
        </div>
      </div>

      {/* Date filter - on top */}
      <div className="mb-4 relative">
        <div
          onClick={() => setShowCalendar(!showCalendar)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer"
          style={{ borderColor: "var(--sand)", color: "var(--navy)" }}
        >
          <CalendarIcon size={16} style={{ color: "var(--muted)" }} />
          <span>{formatDateRange(dateRange?.from, dateRange?.to)}</span>
          {(dateRange?.from || dateRange?.to) && (
            <span
              onClick={(e) => { e.stopPropagation(); setDateRange({ from: undefined, to: undefined }); setPage(0); }}
              className="ml-2 text-xs hover:opacity-70 cursor-pointer"
              style={{ color: "var(--blue)" }}
            >
              Rensa
            </span>
          )}
        </div>
        {showCalendar && (
          <div className="absolute z-50 mt-2 p-4 bg-white rounded-xl border shadow-lg" style={{ borderColor: "var(--sand)" }}>
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={(range) => { setDateRange(range || { from: undefined, to: undefined }); }}
              numberOfMonths={1}
              classNames={{
                today: "bg-amber-100 text-amber-800 font-bold rounded-full",
                range_start: "bg-blue-600 text-white rounded-l-full",
                range_end: "bg-blue-600 text-white rounded-r-full",
                range_middle: "bg-blue-100 text-blue-800",
                day: "hover:bg-blue-50",
              }}
            />
            <button
              onClick={() => { setShowCalendar(false); setPage(0); }}
              className="w-full mt-2 px-3 py-2 rounded-lg text-xs font-medium text-white"
              style={{ backgroundColor: "var(--blue)" }}
            >
              Bekräfta
            </button>
          </div>
        )}
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {ACTION_GROUPS.map(g => (
          <button
            key={g.value}
            onClick={() => { setGroupFilter(g.value); setPage(0); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors`}
            style={{
              backgroundColor: groupFilter === g.value ? g.value ? getActionColor(g.value + "_").bg : "var(--blue)" : "var(--cream)",
              color: groupFilter === g.value ? (g.value ? getActionColor(g.value + "_").text : "white") : "var(--navy)",
            }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* List - cards on mobile */}
      <div className="space-y-3 sm:hidden">
        {loading ? <div className="text-center py-8" style={{ color: "var(--muted)" }}>Laddar...</div> :
        logs.length === 0 ? <div className="text-center py-8" style={{ color: "var(--muted)" }}>Inga loggar</div> :
        logs.map(log => {
          const isExpanded = expanded.has(log.id);
          const colors = getActionColor(log.action);
          return (
            <div key={log.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <button onClick={() => toggleExpand(log.id)} className="w-full p-4 flex items-center justify-between text-left">
                <div className="flex-1">
                  <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: colors.bg, color: colors.text }}>
                    {formatAction(log.action)}
                  </span>
                  <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{log.userName || "—"} · {formatDate(log.createdAt)}</p>
                </div>
                {isExpanded ? <ChevronDown size={18} style={{ color: "var(--muted)" }} /> : <ChevronRight size={18} style={{ color: "var(--muted)" }} />}
              </button>
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-2">
                  <div className="flex justify-between text-xs"><span style={{ color: "var(--muted)" }}>Typ:</span><span style={{ color: "var(--navy)" }}>{log.targetType || "—"}</span></div>
                  <div className="flex justify-between text-xs"><span style={{ color: "var(--muted)" }}>ID:</span><code className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--cream)" }}>{log.targetId?.slice(0, 12) || "—"}</code></div>
                  {log.details && (
                    <div className="mt-2 pt-2 border-t border-gray-50">
                      <p className="text-xs font-medium mb-1" style={{ color: "var(--muted)" }}>Detaljer:</p>
                      <pre className="text-xs p-2 rounded overflow-x-auto" style={{ backgroundColor: "var(--cream)", color: "var(--navy)" }}>
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>Åtgärd</th>
              <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>Användare</th>
              <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>Typ</th>
              <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>Detaljer</th>
              <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>Tid</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center" style={{ color: "var(--muted)" }}>Laddar...</td></tr> :
            logs.length === 0 ? <tr><td colSpan={5} className="px-4 py-8 text-center" style={{ color: "var(--muted)" }}>Inga loggar</td></tr> :
            logs.map(log => {
              const isExpanded = expanded.has(log.id);
              const colors = getActionColor(log.action);
              return (
                <React.Fragment key={log.id}>
                  <tr className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer" onClick={() => toggleExpand(log.id)}>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: colors.bg, color: colors.text }}>
                        {formatAction(log.action)}
                        {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--navy)" }}>{log.userName || "—"}</td>
                    <td className="px-4 py-3" style={{ color: "var(--muted)" }}>{log.targetType || "—"}</td>
                    <td className="px-4 py-3"><code className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: "var(--cream)" }}>{log.targetId?.slice(0, 8) || "—"}...</code></td>
                    <td className="px-4 py-3 text-right" style={{ color: "var(--muted)" }}>{formatDate(log.createdAt)}</td>
                  </tr>
                  {isExpanded && log.details && (
                    <tr className="bg-gray-50/50">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="ml-4 p-3 rounded-xl bg-white border border-gray-100">
                          <p className="text-xs font-medium mb-2" style={{ color: "var(--muted)" }}>Detaljer:</p>
                          <pre className="text-xs overflow-x-auto" style={{ color: "var(--navy)" }}>{JSON.stringify(log.details, null, 2)}</pre>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs" style={{ color: "var(--muted)" }}>Visar {page * limit + 1}-{Math.min((page + 1) * limit, total)} av {total}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50" style={{ borderColor: "var(--sand)", color: "var(--navy)" }}><ChevronLeft size={16} /></button>
            <span className="px-3 py-1.5 text-sm" style={{ color: "var(--muted)" }}>{page + 1} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50" style={{ borderColor: "var(--sand)", color: "var(--navy)" }}><ArrowRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}