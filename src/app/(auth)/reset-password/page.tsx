"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Ogiltig eller utgången länk");
      return;
    }

    const passwordErrors: string[] = [];
    if (password.length < 8) passwordErrors.push("Lösenordet måste vara minst 8 tecken");
    if (!/[A-Z]/.test(password)) passwordErrors.push("Lösenordet måste innehålla minst en stor bokstav");
    if (!/[a-z]/.test(password)) passwordErrors.push("Lösenordet måste innehålla minst en liten bokstav");
    if (!/\d/.test(password)) passwordErrors.push("Lösenordet måste innehålla minst en siffra");
    if (password !== confirmPassword) passwordErrors.push("Lösenorden matchar inte");

    if (passwordErrors.length > 0) {
      setError(passwordErrors.join("\n"));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setSuccess(true);
    } catch {
      setError("Något gick fel, försök igen");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
          <XCircle size={48} className="mx-auto mb-4 text-red-500" />
          <h1 className="text-xl font-bold text-navy">Ogiltig länk</h1>
          <p className="text-sm text-muted mt-2">Den här länken är inte giltig.</p>
          <Link href="/forgot-password" className="inline-block mt-6 text-sm font-medium text-blue transition-all">
            Begär en ny länk
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-sm border border-gray-100">
          <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
          <h1 className="text-xl font-bold text-navy">Lösenordet återställt!</h1>
          <p className="text-sm text-muted mt-2">Du kan nu logga in med ditt nya lösenord.</p>
          <Link href="/login" className="inline-block mt-6 px-6 py-3 rounded-xl text-white font-semibold bg-blue border border-blue cursor-pointer transition-all hover:bg-white hover:text-blue">
            Logga in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-6">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
          Återställ lösenord
        </h1>
        <p className="text-sm text-muted mt-1 mb-6">Välj ett nytt lösenord.</p>

        {error && (
          <ul className="text-red-500 text-sm bg-red-50 px-4 py-3 rounded-xl mb-4 list-disc list-inside space-y-0.5">
            {error.split("\n").map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-navy mb-1.5 block">
              Nytt lösenord
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Minst 8 tecken, stor + liten bokstav + siffra"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-4 text-sm outline-none bg-white pr-12 text-navy"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-all"
              >
                {showPassword ? <Eye size={18} className="text-muted" /> : <EyeOff size={18} className="text-muted" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-navy mb-1.5 block">
              Bekräfta lösenord
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Upprepa lösenordet"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-4 text-sm outline-none bg-white pr-12 text-navy"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-all"
              >
                {showConfirm ? <Eye size={18} className="text-muted" /> : <EyeOff size={18} className="text-muted" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-semibold text-base disabled:opacity-50 cursor-pointer bg-blue border border-blue transition-all hover:bg-white hover:text-blue"
          >
            {loading ? "Återställer..." : "Återställ lösenord"}
          </button>
        </form>
      </div>
    </div>
  );
}
