"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setSent(true);
    } catch {
      setError("Något gick fel, försök igen");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
          <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
          <h1 className="text-xl font-bold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>Kontrollera din e-post</h1>
          <p className="text-sm text-muted mt-2">
            Om ett konto med den angivna e-postadressen finns har vi skickat ett återställningsmejl.
          </p>
          <p className="text-xs text-muted mt-4">
            Har du inte fått något mejl? Kolla skräpposten eller försök igen.
          </p>
          <Link href="/login" className="inline-block mt-6 text-sm font-medium text-blue transition-all">
            Tillbaka till inloggning
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-6">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm border border-gray-100">
        <Link href="/login" className="flex items-center gap-1 text-sm text-muted mb-6 cursor-pointer transition-all">
          <ArrowLeft size={16} /> Tillbaka
        </Link>

        <h1 className="text-2xl font-bold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
          Glömt lösenord?
        </h1>
        <p className="text-sm text-muted mt-1 mb-6">
          Skriv din e-post så skickar vi en återställningslänk.
        </p>

        {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-3 rounded-xl mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-navy mb-1.5 block">
              E-post
            </label>
            <input
              type="email"
              placeholder="din@email.se"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-4 text-sm outline-none bg-white text-navy"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full py-4 rounded-xl text-white font-semibold text-base disabled:opacity-50 cursor-pointer bg-blue flex items-center justify-center gap-2 transition-all"
          >
            <Mail size={18} />
            {loading ? "Skickar..." : "Skicka återställningslänk"}
          </button>
        </form>
      </div>
    </div>
  );
}
