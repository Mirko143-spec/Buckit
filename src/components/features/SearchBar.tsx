"use client";

import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { useDebouncedCallback } from "use-debounce";

interface Suggestion {
  title: string;
  category: string | null;
  subcategory: string | null;
}

interface SearchBarProps {
  initialSuggestions?: Suggestion[];
}

export default function SearchBar({ initialSuggestions = [] }: SearchBarProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    const currentSearch = searchParams.get("search");
    if (!currentSearch && initialSuggestions.length > 0) {
      return initialSuggestions;
    }
    return [];
  }, [initialSuggestions, searchParams]);

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);

    if (term) {
      params.set("search", term);
    } else {
      params.delete("search");
    }
    replace(`${pathname}?${params.toString()}`);
    setShowSuggestions(false);
  }, 300);

  const handleSuggestionClick = (title: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("search", title);
    replace(`${pathname}?${params.toString()}`);
    setShowSuggestions(false);
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        placeholder="Sök..."
        onChange={(e) => {
          handleSearch(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        defaultValue={searchParams.get("search")?.toString()}
        className="w-full bg-transparent outline-none text-base text-navy placeholder:text-muted"
      />

      {/* Suggestions dropdown */}
      {showSuggestions &&
        initialSuggestions.length > 0 &&
        !searchParams.get("search") && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden">
            <div className="px-4 py-2 text-xs font-medium text-muted border-b border-gray-50">
              Menade du:
            </div>
            {initialSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion.title)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between cursor-pointer"
              >
                <span className="text-sm text-navy">{suggestion.title}</span>
                <span className="text-xs text-muted">
                  {suggestion.category || suggestion.subcategory}
                </span>
              </button>
            ))}
          </div>
        )}
    </div>
  );
}

