"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { AdminEvent } from "@/admin/services/events";
import { Category, SubCategory } from "@/db/enums";

interface EventFormProps {
  event?: AdminEvent | null;
}

export default function EventForm({ event }: EventFormProps) {
  const router = useRouter();
  const isEdit = !!event;

  const [title, setTitle] = useState(event?.title ?? "");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [category, setCategory] = useState(event?.category ?? "");
  const [subcategory, setSubcategory] = useState(event?.subcategory ?? "");
  const [icon, setIcon] = useState(event?.icon ?? "");
  const [level, setLevel] = useState(event?.level ?? 0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const generateSlug = (val: string) => {
    return val
      .toLowerCase()
      .replace(/[åä]/g, "a")
      .replace(/ö/g, "o")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit || slug === generateSlug(title)) {
      setSlug(generateSlug(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const body = {
        title,
        slug,
        category: category || null,
        subcategory: subcategory || null,
        icon: icon || null,
        level,
        parentId: null,
      };

      if (isEdit) {
        const res = await fetch(`/api/admin/events/${event.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Kunde inte uppdatera");
        }
      } else {
        if (!title || !slug) {
          throw new Error("Titel och slug krävs");
        }

        const res = await fetch("/api/admin/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Kunde inte skapa");
        }
      }

      router.push("/admin/events");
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
        href="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-70"
        style={{ color: "var(--blue)" }}
      >
        <ArrowLeft size={16} />
        Tillbaka till events
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2
          className="text-lg font-bold mb-6"
          style={{
            color: "var(--navy)",
            fontFamily: "var(--font-playfair)",
          }}
        >
          {isEdit ? "Redigera event" : "Skapa nytt event"}
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ backgroundColor: "#FFF0F0", color: "#FF383C" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Titel
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              placeholder="Eventets titel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              placeholder="event-slug"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              >
                <option value="">Välj kategori</option>
                {Object.values(Category).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                Subkategori
              </label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              >
                <option value="">Välj subkategori</option>
                {Object.values(SubCategory).map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Ikon (emoji)
            </label>
            <input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              placeholder="🍕"
              maxLength={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Nivå
            </label>
            <input
              type="number"
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              min={0}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: "var(--blue)" }}
            >
              {loading ? "Sparar..." : isEdit ? "Spara ändringar" : "Skapa event"}
            </button>
            <Link
              href="/admin/events"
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
