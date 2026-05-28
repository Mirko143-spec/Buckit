"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import type { AdminUser } from "@/admin/services/users";

interface UserFormProps {
  user?: AdminUser | null;
}

export default function UserForm({ user }: UserFormProps) {
  const router = useRouter();
  const isEdit = !!user;

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [age, setAge] = useState(user?.profile?.age ?? 18);
  const [gender, setGender] = useState(user?.profile?.gender ?? "Male");
  const [location, setLocation] = useState(user?.profile?.location ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isEdit) {
        const body: Record<string, string> = {};
        if (name !== user.name) body.name = name;
        if (email !== user.email) body.email = email;
        if (password) body.password = password;

        if (Object.keys(body).length === 0) {
          router.push("/admin/users");
          return;
        }

        const res = await fetch(`/api/admin/users/${user.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Kunde inte uppdatera");
        }
      } else {
        if (!name || !email || !password) {
          throw new Error("Namn, e-post och lösenord krävs");
        }

        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ name, email, password, age, gender, location }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Kunde inte skapa");
        }
      }

      router.push("/admin/users");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Något gick fel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-70"
        style={{ color: "var(--blue)" }}
      >
        <ArrowLeft size={16} />
        Tillbaka till användare
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2
          className="text-lg font-bold mb-6"
          style={{
            color: "var(--navy)",
            fontFamily: "var(--font-playfair)",
          }}
        >
          {isEdit ? "Redigera användare" : "Skapa ny användare"}
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ backgroundColor: "#FFF0F0", color: "#FF383C" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Namn
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              placeholder="Användarens namn"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              E-post
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              placeholder="anvandare@exempel.se"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              {isEdit ? "Nytt lösenord (lämna tomt för att behålla)" : "Lösenord"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 pr-10 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
                placeholder={isEdit ? "Lämna tomt för att behålla" : "Minst 6 tecken"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                style={{ color: "var(--muted)" }}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {!isEdit && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                  Ålder
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                  style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
                  min={18}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                  Kön
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                  style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
                >
                  <option value="Male">Man</option>
                  <option value="Female">Kvinna</option>
                  <option value="Non-binary">Icke-binär</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                  Stad
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                  style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
                  placeholder="Stockholm"
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: "var(--blue)" }}
            >
              {loading ? "Sparar..." : isEdit ? "Spara ändringar" : "Skapa användare"}
            </button>
            <Link
              href="/admin/users"
              className="px-6 py-2.5 rounded-xl text-sm font-semibold border transition-colors hover:bg-gray-50"
              style={{ color: "var(--muted)", borderColor: "var(--sand)" }}
            >
              Avbryt
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
