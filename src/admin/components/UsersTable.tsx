"use client";

import Link from "next/link";
import { Pencil, Trash2, Mail, User as UserIcon, CalendarDays, ToggleLeft, ToggleRight, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import type { AdminUser } from "@/admin/services/users";

interface UsersTableProps {
  users: AdminUser[];
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, isActive: boolean) => void;
  onConfirmEmail: (id: string) => void;
}

export default function UsersTable({ users, onDelete, onToggleStatus, onConfirmEmail }: UsersTableProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <>
      {/* Mobile: card layout */}
      <div className="sm:hidden space-y-3">
        {users.length === 0 && (
          <p className="text-center py-8 text-sm" style={{ color: "var(--muted)" }}>
            Inga användare hittades
          </p>
        )}
        {users.map((user) => (
          <div key={user.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-sm" style={{ color: "var(--navy)" }}>
                {user.name}
              </span>
              <span className="text-xs" style={{ color: "var(--muted)" }}>
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("sv-SE")
                  : "—"}
              </span>
            </div>
            <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>
              <Mail size={11} className="inline mr-1" />
              {user.email}
            </p>
            <p className="text-xs mb-3 flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}>
                {user.isActive ? <CheckCircle size={10} /> : <XCircle size={10} />}
                {user.isActive ? "Aktiv" : "Inaktiv"}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                user.emailConfirmed ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
              }`}>
                {user.emailConfirmed ? "E-post bekräftad" : "Ej bekräftad"}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/admin/users/${user.id}/edit`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-blue-50"
                style={{ color: "var(--blue)", backgroundColor: "var(--blue-pale)" }}
              >
                <Pencil size={11} />
                Redigera
              </Link>
              <button
                onClick={() => onToggleStatus(user.id, !user.isActive)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                style={{ 
                  color: user.isActive ? "#FF383C" : "var(--blue)", 
                  backgroundColor: user.isActive ? "#FFF0F0" : "var(--blue-pale)" 
                }}
              >
                {user.isActive ? <ToggleLeft size={11} /> : <ToggleRight size={11} />}
                {user.isActive ? "Inaktivera" : "Aktivera"}
              </button>
              {!user.emailConfirmed && (
                <button
                  onClick={() => onConfirmEmail(user.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                  style={{ color: "var(--blue)", backgroundColor: "var(--blue-pale)" }}
                >
                  <CheckCircle size={11} />
                  Bekräfta e-post
                </button>
              )}
              <button
                onClick={() => setConfirmId(confirmId === user.id ? null : user.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-red-50 cursor-pointer"
                style={{ color: "#FF383C", backgroundColor: "#FFF0F0" }}
              >
                <Trash2 size={11} />
                Ta bort
              </button>
            </div>
            {confirmId === user.id && (
              <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100">
                <span className="text-xs" style={{ color: "var(--muted)" }}>Är du säker?</span>
                <button
                  onClick={() => { onDelete(user.id); setConfirmId(null); }}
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
                  <UserIcon size={14} className="inline mr-1" />
                  Namn
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  <Mail size={14} className="inline mr-1" />
                  E-post
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  <CalendarDays size={14} className="inline mr-1" />
                  Skapad
                </th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Status
                </th>
                <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--muted)" }}>
                  Åtgärder
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-medium" style={{ color: "var(--navy)" }}>
                      {user.name}
                    </span>
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {user.email}
                  </td>
                  <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("sv-SE")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {user.isActive ? <CheckCircle size={10} /> : <XCircle size={10} />}
                        {user.isActive ? "Aktiv" : "Inaktiv"}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        user.emailConfirmed ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {user.emailConfirmed ? "Bekräftad" : "Ej bekräftad"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      <Link
                        href={`/admin/users/${user.id}/edit`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-blue-50"
                        style={{ color: "var(--blue)" }}
                      >
                        <Pencil size={13} />
                        Redigera
                      </Link>
                      <button
                        onClick={() => onToggleStatus(user.id, !user.isActive)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        style={{ color: user.isActive ? "#FF383C" : "var(--blue)" }}
                      >
                        {user.isActive ? <ToggleLeft size={13} /> : <ToggleRight size={13} />}
                        {user.isActive ? "Inaktivera" : "Aktivera"}
                      </button>
                      {!user.emailConfirmed && (
                        <button
                          onClick={() => onConfirmEmail(user.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                          style={{ color: "var(--blue)" }}
                        >
                          <CheckCircle size={13} />
                          Bekräfta e-post
                        </button>
                      )}
                      <button
                        onClick={() => setConfirmId(confirmId === user.id ? null : user.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-red-50 cursor-pointer"
                        style={{ color: "#FF383C" }}
                      >
                        <Trash2 size={13} />
                        Ta bort
                      </button>
                    </div>
                    {confirmId === user.id && (
                      <div className="mt-2 flex items-center justify-end gap-2">
                        <span className="text-xs" style={{ color: "var(--muted)" }}>Är du säker?</span>
                        <button
                          onClick={() => { onDelete(user.id); setConfirmId(null); }}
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
