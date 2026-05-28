"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";

const CITIES = [
  "Stockholm",
  "Göteborg",
  "Malmö",
  "Uppsala",
  "Västerås",
  "Örebro",
  "Linköping",
  "Helsingborg",
  "Jönköping",
  "Norrköping",
  "Lund",
  "Umeå",
  "Gävle",
  "Borås",
  "Södertälje",
  "Eskilstuna",
  "Halmstad",
  "Växjö",
  "Karlstad",
  "Sundsvall",
];

interface ExistingProfile {
  nickname: string;
  age: number;
  gender: string;
  location: string;
  bio: string;
  avatarUrl: string | null;
}

export default function ProfileSetup() {
  const [existingProfile, setExistingProfile] =
    useState<ExistingProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/userprofiles/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setExistingProfile(data);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);

    const response = await fetch("/api/userprofiles/me", {
      method: "PATCH",
      credentials: "include",
      body: JSON.stringify({
        nickname: formData.get("nickname"),
        gender: formData.get("gender"),
        location: formData.get("location"),
        bio: formData.get("bio"),
      }),
    });

    setLoading(false);

    if (response.ok) {
      router.push(existingProfile ? "/profile" : "/onboarding");
    } else {
      setError("Något gick fel, försök igen.");
    }
  };

  const isEditing = !!existingProfile;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center"
      style={{ backgroundColor: "var(--cream)" }}
    >
      <div className="max-w-6xl w-full flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center px-5 pt-6 pb-2 relative">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-[#1C2E420F] hover:bg-[#1C2E4226] transition-colors cursor-pointer"
        >
          <ArrowLeft
            size={18}
            style={{ color: "var(--navy)" }}
            strokeWidth={2}
          />
        </button>
        <h1
          className="absolute left-1/2 -translate-x-1/2 font-bold text-lg"
          style={{ color: "var(--navy)", fontFamily: "var(--font-playfair)" }}
        >
          {isEditing ? "Redigera profil" : "Skapa profil"}
        </h1>
      </div>

      <p className="px-5 pb-4 text-sm" style={{ color: "var(--muted)" }}>
        {isEditing
          ? "Uppdatera dina uppgifter."
          : "Fyll i dina uppgifter för att komma igång."}
      </p>

      {/* Scrollable form */}
      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto px-5 pb-6 flex flex-col gap-5"
      >
        {/* Smeknamn */}
        <div>
          <label
            className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
            style={{ color: "var(--muted)" }}
          >
            Smeknamn
          </label>
          <input
            name="nickname"
            defaultValue={existingProfile?.nickname}
            placeholder="Ditt smeknamn"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base outline-none bg-white"
            style={{ color: "var(--navy)" }}
          />
        </div>

        {/* Kön */}
        <div>
          <label
            className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
            style={{ color: "var(--muted)" }}
          >
            Kön
          </label>
          <select
            key={existingProfile?.gender ?? ""}
            name="gender"
            defaultValue={existingProfile?.gender ?? ""}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base bg-white appearance-none"
            style={{ color: "var(--navy)" }}
          >
            <option value="" disabled>
              Välj kön
            </option>
            <option value="Male">Man</option>
            <option value="Female">Kvinna</option>
            <option value="Non_binary">Icke-binär</option>
          </select>
        </div>

        {/* Plats */}
        <div>
          <label
            className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
            style={{ color: "var(--muted)" }}
          >
            Stad
          </label>
          <div className="relative">
            <MapPin
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--muted)" }}
            />
            <select
              key={existingProfile?.location ?? "unset"}
              name="location"
              defaultValue={existingProfile?.location ?? "Stockholm"}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-base bg-white appearance-none"
              style={{ color: "var(--navy)" }}
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Bio */}
        <div>
          <label
            className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
            style={{ color: "var(--muted)" }}
          >
            Bio
          </label>
          <textarea
            name="bio"
            defaultValue={existingProfile?.bio}
            placeholder="Berätta lite om dig själv..."
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base outline-none resize-none bg-white"
            style={{ color: "var(--navy)" }}
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-2xl text-white font-semibold text-base disabled:opacity-50 cursor-pointer transition-all mt-2 border border-navy hover:bg-white hover:text-navy"
          style={{ backgroundColor: "var(--navy)" }}
        >
          {loading ? "Sparar..." : "Spara profil"}
        </button>
      </form>
      </div>
    </div>
  );
}
