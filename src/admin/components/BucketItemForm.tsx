"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarIcon } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { sv } from "date-fns/locale";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { AdminBucketItem } from "@/admin/services/bucket-items";

interface BucketItemFormProps {
  item?: AdminBucketItem | null;
}

const STATUS_OPTIONS = ["active", "matched", "expired"];

export default function BucketItemForm({ item }: BucketItemFormProps) {
  const router = useRouter();
  const isEdit = !!item;

  const [description, setDescription] = useState(item?.description ?? "");
  const [location, setLocation] = useState(item?.location ?? "");
  const [minPeople, setMinPeople] = useState(item?.minPeople ?? 3);
  const [maxPeople, setMaxPeople] = useState(item?.maxPeople ?? null);
  const [minAge, setMinAge] = useState(item?.minAge ?? 18);
  const [maxAge, setMaxAge] = useState(item?.maxAge ?? null);
  const [gender, setGender] = useState(item?.gender ?? "all");
  const [status, setStatus] = useState(item?.status ?? "active");
  const [when, setWhen] = useState<Date | undefined>(
    item?.when ? new Date(item.when) : undefined
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item?.when) {
      console.log("[BucketItemForm] item.when raw:", item.when, "parsed:", new Date(item.when));
    }
  }, [item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const body = {
        description: description || null,
        location,
        minPeople,
        maxPeople,
        minAge,
        maxAge,
        gender,
        status,
        when: when ? when.toISOString() : null,
      };

      console.log("[BucketItemForm] submitting body:", body);

      if (isEdit) {
        const res = await fetch(`/api/admin/bucket-items/${item.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await res.json();
        console.log("[BucketItemForm] API response:", data);

        if (!res.ok) {
          throw new Error(data.error || "Kunde inte uppdatera");
        }
      }

      router.push("/admin/bucket-items");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Något gick fel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <Link
        href="/admin/bucket-items"
        className="inline-flex items-center gap-1.5 text-sm font-medium mb-6 transition-colors hover:opacity-70"
        style={{ color: "var(--blue)" }}
      >
        <ArrowLeft size={16} />
        Tillbaka till bucket-objekt
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2
          className="text-lg font-bold mb-6"
          style={{
            color: "var(--navy)",
            fontFamily: "var(--font-playfair)",
          }}
        >
          {isEdit ? "Redigera bucket-objekt" : "Skapa nytt bucket-objekt"}
        </h2>

        {isEdit && item && (
          <div className="mb-4 p-3 rounded-xl text-sm" style={{ backgroundColor: "var(--blue-pale)" }}>
            <span className="font-medium" style={{ color: "var(--navy)" }}>{item.itemTitle}</span>
            <span style={{ color: "var(--muted)" }}> — av {item.userName ?? "okänd"}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ backgroundColor: "#FFF0F0", color: "#FF383C" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Datum
            </label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-11 rounded-xl border text-sm",
                    !when && "text-muted-foreground"
                  )}
                  style={{ borderColor: "var(--sand)" }}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {when ? format(when, "PPP", { locale: sv }) : "Välj datum"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-white rounded-xl shadow-lg border border-gray-100" align="start">
                <Calendar
                  mode="single"
                  selected={when}
                  onSelect={(date) => { console.log("[BucketItemForm] Calendar onSelect:", date); setWhen(date); }}
                  initialFocus
                  locale={sv}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                Min. antal
              </label>
              <input
                type="number"
                value={minPeople}
                onChange={(e) => setMinPeople(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
                min={1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                Max. antal
              </label>
              <input
                type="number"
                value={maxPeople ?? ""}
                onChange={(e) => setMaxPeople(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                Min. ålder
              </label>
              <input
                type="number"
                value={minAge}
                onChange={(e) => setMinAge(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
                min={0}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
                Max. ålder
              </label>
              <input
                type="number"
                value={maxAge ?? ""}
                onChange={(e) => setMaxAge(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
                style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              />
            </div>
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
              <option value="all">Alla</option>
              <option value="male">Man</option>
              <option value="female">Kvinna</option>
              <option value="non_binary">Icke-binär</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Plats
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

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Beskrivning
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400 resize-none"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
              placeholder="Beskrivning..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--navy)" }}>
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-blue-400"
              style={{ borderColor: "var(--sand)", color: "var(--navy)", backgroundColor: "var(--cream)" }}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: "var(--blue)" }}
            >
              {loading ? "Sparar..." : isEdit ? "Spara ändringar" : "Skapa"}
            </button>
            <Link
              href="/admin/bucket-items"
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
