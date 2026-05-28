"use client";

import { useState, useEffect } from "react";

export default function EmailSettingsToggle() {
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/email-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.requireEmailConfirmation !== undefined) {
          setEnabled(data.requireEmailConfirmation);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = async () => {
    const next = !enabled;
    setEnabled(next);
    try {
      await fetch("/api/admin/email-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requireEmailConfirmation: next }),
      });
    } catch {
      setEnabled(!next);
    }
  };

  if (loading) return null;

  return (
    <div className="bg-white rounded-2xl p-5 mb-6 border border-gray-100 shadow-sm">
      <label className="flex items-center justify-between cursor-pointer">
        <div>
          <span className="font-medium text-sm" style={{ color: "var(--navy)" }}>
            Kräv e-postbekräftelse vid registrering
          </span>
          <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
            När aktiv måste nya användare bekräfta sin e-post innan de kan logga in.
            {!enabled && (
              <span className="block mt-1 text-yellow-700">
                ⚠ Inaktiverad – alla nya användare markeras automatiskt som bekräftade
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={toggle}
          className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
            enabled ? "bg-blue" : "bg-gray-300"
          }`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            enabled ? "translate-x-6" : ""
          }`} />
        </button>
      </label>
    </div>
  );
}
