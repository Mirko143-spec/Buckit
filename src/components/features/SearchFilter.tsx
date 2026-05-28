"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { SlidersHorizontal } from "lucide-react";
import { FormDatePicker } from "./FormDatePicker";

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

interface SearchFilterProps {
  userAge?: number;
}

export default function SearchFilter({ userAge }: SearchFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const currentMinAge = searchParams.get("minAge")
    ? Number(searchParams.get("minAge"))
    : (userAge ?? 18);
  const currentMaxAge = searchParams.get("maxAge")
    ? Number(searchParams.get("maxAge"))
    : 99;
  const currentGender = searchParams
    .get("gender")
    ?.split(",")
    .filter(Boolean) ?? ["all"];
  const currentLocation = searchParams.get("location") ?? "";

  const currentStarDate = searchParams.get("startDate") ?? "";
  const currentEndDate = searchParams.get("endDate") ?? "";

  const [minAge, setMinAge] = useState(currentMinAge);
  const [maxAge, setMaxAge] = useState(currentMaxAge);
  const [genders, setGenders] = useState<string[]>(currentGender);
  const [location, setLocation] = useState(currentLocation);
  const [startDate, setStartDate] = useState(currentStarDate);
  const [endDate, setEndDate] = useState(currentEndDate);

  const hasActiveFilters =
    searchParams.has("minAge") ||
    searchParams.has("maxAge") ||
    searchParams.has("gender") ||
    searchParams.has("location") ||
    searchParams.has("startDate") ||
    searchParams.has("endDate");

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement;

      if (
        dropdownRef.current &&
        dropdownRef.current.contains(target)
      ) {
        return;
      }

      if (
        target.closest('[role="dialog"]') || 
        target.closest('.rdp') ||            
        target.closest('.react-datepicker')  
      ) {
        return;
      }

      setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleGender = (value: string) => {
    if (value === "all") {
      setGenders(["all"]);
    } else {
      const filtered = genders.filter((g) => g !== "all");
      if (filtered.includes(value)) {
        setGenders(filtered.filter((g) => g !== value));
      } else {
        setGenders([...filtered, value]);
      }
    }
  };

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("minAge", minAge.toString());
    params.set("maxAge", maxAge.toString());
    if (genders.includes("all")) {
      params.delete("gender");
    } else {
      params.set("gender", genders.join(","));
    }
    if (location) {
      params.set("location", location);
    } else {
      params.delete("location");
    }

    if (startDate) {
      params.set("startDate", startDate);
    } else {
      params.delete("starDate");
    }

    if (endDate) {
      params.set("endDate", endDate);
    } else {
      params.delete("endDate");
    }

    router.push(`/?${params.toString()}`, { scroll: false });
    setIsOpen(false);
  };

  const handleClear = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("minAge");
    params.delete("maxAge");
    params.delete("gender");
    params.delete("location");
    params.delete("startDate");
    params.delete("endDate");

    router.push(`/?${params.toString()}`, { scroll: false });
    setMinAge(userAge ?? 18);
    setMaxAge(99);
    setGenders(["all"]);
    setLocation("");
    setStartDate("");
    setEndDate("");
    setIsOpen(false);
  };

  const genderOptions = [
    { value: "all", label: "Alla" },
    { value: "male", label: "Man" },
    { value: "female", label: "Kvinna" },
    { value: "non-binary", label: "Icke-binär" },
  ];

  return (
    <div className="relative flex-shrink-0" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative cursor-pointer"
      >
        <SlidersHorizontal
          size={18}
          strokeWidth={1.5}
          className={hasActiveFilters ? "text-navy" : "text-muted"}
        />
        {hasActiveFilters && (
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue" />
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-3 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 w-72 p-5">
          {/* Age range */}
          <p className="text-sm font-semibold text-navy mb-3">Ålder</p>
          <div className="flex justify-between text-xs text-muted mb-1">
            <span>{minAge} år</span>
            <span>{maxAge} år</span>
          </div>
          <input
            type="range"
            min={userAge ?? 18}
            max={99}
            value={minAge}
            onChange={(e) =>
              setMinAge(Math.min(Number(e.target.value), maxAge - 1))
            }
            className="w-full mb-2"
            style={{ accentColor: "#4A7AAB" }}
          />
          <input
            type="range"
            min={userAge ?? 18}
            max={99}
            value={maxAge}
            onChange={(e) =>
              setMaxAge(Math.max(Number(e.target.value), minAge + 1))
            }
            className="w-full mb-5"
            style={{ accentColor: "#4A7AAB" }}
          />

          {/* Datumintervall */}
          <p className="text-sm font-semibold text-navy mb-3">Datum</p>
          <div className="flex flex-col gap-3 mb-5">
              <FormDatePicker
                label="Startdatum"
                value={startDate ? new Date(startDate) : undefined}
                onChange={(date: Date | undefined) => {
                  if (date) {
                    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
                    setStartDate(localDate.toISOString().split("T")[0]);
                  } else {
                    setStartDate("");
                  }
                }}
              />
              <FormDatePicker
                label="Slutdatum"
                value={endDate ? new Date(endDate) : undefined}
                onChange={(date: Date | undefined) => {
                  if (date) {
                    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
                    setEndDate(localDate.toISOString().split("T")[0]);
                  } else {
                    setEndDate("");
                  }
                }}
              />
          </div>

          {/* Gender */}
          <p className="text-sm font-semibold text-navy mb-3">Kön</p>
          <div className="flex flex-wrap gap-2 mb-5">
            {genderOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => toggleGender(opt.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border-[1.5px] ${
                  genders.includes(opt.value)
                    ? "bg-[#4A7AAB] text-white border-[#4A7AAB] hover:bg-white hover:text-[#4A7AAB]"
                    : "bg-white text-muted border-[#1C2E4229] hover:bg-[#4A7AAB] hover:text-white hover:border-[#4A7AAB]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Location */}
          <p className="text-sm font-semibold text-navy mb-3">Stad</p>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-base bg-white appearance-none mb-5"
            style={{ color: location ? "var(--navy)" : "var(--muted)" }}
          >
            <option value="">Alla städer</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={handleClear}
              className="flex-1 py-2 rounded-full border border-gray-200 text-xs text-muted cursor-pointer hover:border-gray-400 transition-colors"
            >
              Rensa
            </button>
            <button
              onClick={handleApply}
              className="flex-1 py-2 rounded-full text-white text-xs font-semibold cursor-pointer transition-all"
              style={{ backgroundColor: "#4A7AAB" }}
            >
              Tillämpa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
