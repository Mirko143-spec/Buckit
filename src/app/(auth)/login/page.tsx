"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { EyeOff, Eye } from "lucide-react";
import Link from "next/link";
import { BuckitLogo } from "@/components/ui/BuckitLogo";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = "E-post krävs";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Ogiltig e-postadress";
    if (!password) newErrors.password = "Lösenord krävs";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({ form: data.error || "Inloggning misslyckades" });
        return;
      }

      setUser(data.user);
      router.push("/profile");
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      setErrors({ form: "Något gick fel, försök igen" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-cream">
      <div className="flex items-center justify-center bg-blue h-[45vh] md:h-auto md:w-2/5 md:min-h-screen px-6">
        <div>
          {/* <h2
            className="text-white font-bold text-5xl md:text-6xl"
            style={{ fontFamily: "var(--font-playfair)" }} */}
          {/* > */}
          <BuckitLogo variant="badge" className="w-64" />
          {/* </h2> */}
          <p className="text-white/70 text-xl mt-2 text-center">
            Kom ut och gör det.
          </p>
        </div>
      </div>

      <div className="md:flex-1 md:flex md:items-center md:justify-center">
        <form
          className="flex flex-col px-6 pt-8 gap-4 md:w-full md:max-w-lg md:pt-0 md:py-10"
          onSubmit={handleSubmit}
        >
          <div>
            <h1
              className="text-2xl md:text-4xl font-bold text-navy"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Välkommen
            </h1>
          </div>

          {errors.form && <p className="text-red-500 text-sm bg-red-50 px-4 py-3 rounded-xl">{errors.form}</p>}

          <div>
            <label className="text-sm font-semibold text-navy mb-1.5 block">
              E-post
            </label>
            <input
              type="email"
              placeholder="din@email.se"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
              className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm outline-none bg-white text-navy"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold text-navy mb-1.5 block">
              Lösenord
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-5 py-4 text-sm text-navy outline-none bg-white pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer transition-all"
              >
                {showPassword ? (
                  <Eye size={18} className="text-muted" />
                ) : (
                  <EyeOff size={18} className="text-muted" />
                )}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <Link href="/forgot-password" className="text-[12px] font-medium text-blue transition-all hover:underline">
            Glömt lösenord?
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white font-semibold text-base disabled:opacity-50 cursor-pointer bg-blue border border-blue transition-all hover:bg-white hover:text-blue"
          >
            {loading ? "Loggar in..." : "Logga in"}
          </button>

          <p className="text-sm flex justify-center">
            Inte medlem?&nbsp;
            <Link href="/register" className="font-bold text-blue transition-all">
              Registrera dig
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
