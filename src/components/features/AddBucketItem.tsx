"use client";

import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { X, MapPin, ChevronLeft } from "lucide-react";
import { addToBucket } from "@/lib/actions/bucket";
import { toast } from "sonner";
import dynamic from "next/dynamic";

interface Item {
  id: string;
  title: string;
  category: string | null;
  icon: string | null;
}

interface AddBucketItemProps {
  itemId?: string;
  title?: string;
  items?: Item[];
}

function DualSlider({
  min,
  max,
  minVal,
  maxVal,
  onMinChange,
  onMaxChange,
}: {
  min: number;
  max: number;
  minVal: number;
  maxVal: number;
  onMinChange: (v: number) => void;
  onMaxChange: (v: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const minPct = ((minVal - min) / (max - min)) * 100;
  const maxPct = ((maxVal - min) / (max - min)) * 100;

  const startDrag =
    (type: "min" | "max") => (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const track = trackRef.current;
      if (!track) return;

      const getX = (ev: MouseEvent | TouchEvent) =>
        "touches" in ev ? ev.touches[0].clientX : ev.clientX;

      const move = (ev: MouseEvent | TouchEvent) => {
        const rect = track.getBoundingClientRect();
        const pct = Math.max(
          0,
          Math.min(1, (getX(ev) - rect.left) / rect.width),
        );
        const value = Math.round(min + pct * (max - min));
        if (type === "min") onMinChange(Math.min(value, maxVal - 1));
        else onMaxChange(Math.max(value, minVal + 1));
      };

      const stop = () => {
        document.removeEventListener("mousemove", move);
        document.removeEventListener("mouseup", stop);
        document.removeEventListener("touchmove", move);
        document.removeEventListener("touchend", stop);
      };

      document.addEventListener("mousemove", move);
      document.addEventListener("mouseup", stop);
      document.addEventListener("touchmove", move, { passive: false });
      document.addEventListener("touchend", stop);
    };

  return (
    <div ref={trackRef} className="relative mx-1" style={{ height: "44px" }}>
      {/* Track */}
      <div className="absolute left-0 right-0 h-1.5 rounded-full top-1/2 -translate-y-1/2 bg-gray-200">
        <div
          className="absolute h-full rounded-full"
          style={{
            left: `${minPct}%`,
            right: `${100 - maxPct}%`,
            backgroundColor: "#4A7AAB",
          }}
        />
      </div>
      {/* Min thumb */}
      <div
        className="absolute w-5 h-5 rounded-full bg-white border-2 shadow-sm cursor-grab active:cursor-grabbing"
        style={{
          left: `calc(${minPct}% - 10px)`,
          top: "50%",
          transform: "translateY(-50%)",
          borderColor: "#4A7AAB",
          zIndex: 3,
        }}
        onMouseDown={startDrag("min")}
        onTouchStart={startDrag("min")}
      />
      {/* Max thumb */}
      <div
        className="absolute w-5 h-5 rounded-full bg-white border-2 shadow-sm cursor-grab active:cursor-grabbing"
        style={{
          left: `calc(${maxPct}% - 10px)`,
          top: "50%",
          transform: "translateY(-50%)",
          borderColor: "#4A7AAB",
          zIndex: 4,
        }}
        onMouseDown={startDrag("max")}
        onTouchStart={startDrag("max")}
      />
    </div>
  );
}

const FormDatePicker = dynamic(
  () => import("./FormDatePicker").then((mod) => mod.FormDatePicker),
  { ssr: false },
);

const CATEGORIES = ["Hänga", "Sport & Motion", "Event & Kultur"];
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

export default function AddBucketItem({
  itemId,
  title,
  items = [],
}: AddBucketItemProps) {
  const prefilled = !!itemId;
  const router = useRouter();

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [selectedItemId, setSelectedItemId] = useState(itemId ?? "");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [location, setLocation] = useState("Stockholm");
  const [minPeople, setMinPeople] = useState(3);
  const [maxPeople, setMaxPeople] = useState<number | null>(null);
  const [gender, setGender] = useState("all");
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(99);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [minPeopleInput, setMinPeopleInput] = useState(String(minPeople));

  const filteredItems = items.filter((i) => i.category === category);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setSelectedItemId("");
  };

  async function handleSubmit() {
    if (!selectedItemId) {
      setError("Välj en aktivitet");
      return;
    }

    if (!selectedDate) {
      setError("Välj ett datum");
      return;
    }

    setLoading(true);
    setError(null);

    const itemTitle = prefilled
      ? (title ?? "")
      : (filteredItems.find((i) => i.id === selectedItemId)?.title ?? "");

    const result = await addToBucket({
      itemId: selectedItemId,
      title: itemTitle,
      description: description || null,
      minPeople,
      maxPeople: maxPeople,
      gender: gender as "all" | "male" | "female" | "non_binary",
      location,
      minAge,
      maxAge: maxAge < 99 ? maxAge : null,
      when: selectedDate ? selectedDate : new Date(),
    });

    if (result.error) {
      const msg =
        typeof result.error === "string" ? result.error : "Valideringsfel";
      setError(msg);
      toast.error(msg);
      setLoading(false);
    } else {
      toast("Aktivitet tillagd i din bucket!", {
        description: "Du kan se den i din bucket.",
      });
      router.push("/bucket");
    }
  }

  return (
    <div className="min-h-screen bg-cream md:py-8">
      <div className="md:max-w-6xl md:mx-auto">
        <div className="flex items-center px-5 md:px-0 pt-6 pb-2 md:pb-4 md:pt-0 relative">
          <button
            onClick={() => router.back()}
            className="md:hidden cursor-pointer w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#1C2E420F" }}
          >
            <X size={18} style={{ color: "var(--navy)" }} strokeWidth={2} />
          </button>
          <h1
            className="absolute left-1/2 -translate-x-1/2 font-bold text-2xl md:relative md:left-0 md:translate-x-0 md:text-3xl"
            style={{
              color: "var(--navy)",
              fontFamily: "var(--font-playfair)",
            }}
          >
            Ny aktivitet
          </h1>
        </div>

        <div className="md:bg-white md:rounded-2xl md:shadow-sm flex flex-col">
          <div className="hidden md:flex px-5 md:px-8 pt-6">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-sm font-semibold text-navy cursor-pointer"
            >
              <ChevronLeft size={18} />
              Avbryt
            </button>
          </div>
          <p
            className="px-5 md:px-8 pt-6 pb-4 text-sm"
            style={{ color: "var(--muted)" }}
          >
            Lägg upp vilken aktivitet du vill göra – vi matchar dig med folk
          </p>

          <div className="px-5 md:px-8 pb-6 flex flex-col gap-5 md:grid md:grid-cols-2 md:gap-x-5">
            {prefilled ? (
              <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 md:col-span-2">
                <p
                  className="font-semibold text-sm"
                  style={{ color: "var(--navy)" }}
                >
                  {title}
                </p>
              </div>
            ) : (
              <>
                {/* Kategori */}
                <div>
                  <label
                    className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                    style={{ color: "var(--muted)" }}
                  >
                    Kategori
                  </label>
                  <select
                    className="w-full border cursor-pointer border-gray-200 rounded-xl px-4 py-3 text-base bg-white appearance-none"
                    style={{ color: "var(--navy)" }}
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Vad */}
                <div>
                  <label
                    className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                    style={{ color: "var(--muted)" }}
                  >
                    Vad
                  </label>
                  <select
                    className="w-full border cursor-pointer border-gray-200 rounded-xl px-4 py-3 text-base bg-white appearance-none"
                    style={{
                      color: selectedItemId ? "var(--navy)" : "var(--muted)",
                    }}
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                  >
                    <option value="" disabled style={{ color: "var(--muted)" }}>
                      Välj aktivitet
                    </option>
                    {filteredItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* När */}
            <div suppressHydrationWarning>
              <FormDatePicker
                label="När"
                value={selectedDate}
                onChange={setSelectedDate}
              />
            </div>

            {/* Plats */}
            <div>
              <label
                className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                style={{ color: "var(--muted)" }}
              >
                Plats
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--muted)" }}
                />
                <select
                  className="w-full border cursor-pointer border-gray-200 rounded-xl pl-10 pr-4 py-3 text-base bg-white appearance-none"
                  style={{ color: "var(--navy)" }}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Antal + Kön */}
            <div className="flex gap-3 md:col-span-2">
              <div className="flex-1 min-w-0">
                <label
                  className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                  style={{ color: "var(--muted)" }}
                >
                  Min antal
                </label>

                <input
                  type="number"
                  min={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base bg-white outline-none"
                  style={{ color: "var(--navy)" }}
                  value={minPeopleInput}
                  onChange={(e) => setMinPeopleInput(e.target.value)}
                  onBlur={(e) => {
                    const val = Math.max(3, Number(e.target.value) || 3);
                    setMinPeople(val);
                    setMinPeopleInput(String(val));
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <label
                  className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                  style={{ color: "var(--muted)" }}
                >
                  Max antal
                </label>
                <input
                  type="number"
                  min={minPeople}
                  placeholder="Inget max"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base bg-white outline-none"
                  style={{ color: "var(--navy)" }}
                  value={maxPeople ?? ""}
                  onChange={(e) =>
                    setMaxPeople(e.target.value ? Number(e.target.value) : null)
                  }
                  onBlur={(e) =>
                    setMaxPeople(
                      e.target.value
                        ? Math.max(minPeople, Number(e.target.value))
                        : null,
                    )
                  }
                />
              </div>
              <div className="flex-1 min-w-0">
                <label
                  className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                  style={{ color: "var(--muted)" }}
                >
                  Kön
                </label>
                <select
                  className="w-full border cursor-pointer border-gray-200 rounded-xl px-4 py-3 text-base bg-white appearance-none"
                  style={{ color: "var(--navy)" }}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="all">Alla</option>
                  <option value="male">Man</option>
                  <option value="female">Kvinna</option>
                  <option value="non_binary">Icke-binär</option>
                </select>
              </div>
            </div>

            {/* Ålder */}
            <div className="md:col-span-2">
              <label
                className="text-xs font-semibold uppercase tracking-wide mb-3 block"
                style={{ color: "var(--muted)" }}
              >
                Ålder
              </label>
              <DualSlider
                min={18}
                max={99}
                minVal={minAge}
                maxVal={maxAge}
                onMinChange={setMinAge}
                onMaxChange={setMaxAge}
              />
              <div
                className="flex justify-between text-sm font-medium mt-1"
                style={{ color: "var(--navy)" }}
              >
                <span>{minAge}</span>
                <span>{maxAge >= 99 ? "99+" : maxAge}</span>
              </div>
            </div>

            {/* Beskrivning */}
            <div className="md:col-span-2">
              <label
                className="text-xs font-semibold uppercase tracking-wide mb-1.5 block"
                style={{ color: "var(--muted)" }}
              >
                Beskrivning
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base bg-white outline-none resize-none"
                style={{ color: "var(--navy)" }}
                placeholder="Berätta lite om vad du har i tankarna..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm md:col-span-2">{error}</p>
            )}
          </div>

          {/* Submit */}
          <div className="px-5 md:px-8 pb-28 md:pb-8 pt-4 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 rounded-2xl text-white bg-blue font-semibold text-base disabled:opacity-50 cursor-pointer transition-all"
            >
              {loading ? "Lägger till..." : "Lägg till i Bucket"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
