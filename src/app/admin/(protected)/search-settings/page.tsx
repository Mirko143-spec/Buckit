"use client";

import { useState, useMemo } from "react";
import { DEFAULT_THRESHOLD_LEVELS, getSearchConfig, updateSearchConfig, DEFAULT_RECOMMENDED_EXPLORE_LEVEL, DEFAULT_RECOMMENDED_FEED_LEVEL } from "@/admin/config/search-threshold";
import { Check } from "lucide-react";

export default function SearchSettingsPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const currentConfig = useMemo(() => getSearchConfig(), [refreshKey]);
  const [exploreLevel, setExploreLevel] = useState(currentConfig.recommendedExploreLevel);
  const [feedLevel, setFeedLevel] = useState(currentConfig.recommendedFeedLevel);
  const [saved, setSaved] = useState(false);

  const hasChanges = exploreLevel !== currentConfig.recommendedExploreLevel
    || feedLevel !== currentConfig.recommendedFeedLevel;

  const handleConfirm = () => {
    updateSearchConfig({
      recommendedExploreLevel: exploreLevel,
      recommendedFeedLevel: feedLevel,
    });
    setRefreshKey(k => k + 1);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setExploreLevel(currentConfig.recommendedExploreLevel);
    setFeedLevel(currentConfig.recommendedFeedLevel);
  };

  const LevelCard = ({ 
    level, 
    selected, 
    onSelect, 
    isCurrent,
    isDefault 
  }: { 
    level: typeof DEFAULT_THRESHOLD_LEVELS[0]; 
    selected: boolean; 
    onSelect: () => void;
    isCurrent: boolean;
    isDefault: boolean;
  }) => (
    <label
      className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all ${
        selected 
          ? "border-blue-500 bg-blue-50" 
          : "border-gray-100 hover:border-gray-200"
      } ${isCurrent ? 'ring-2 ring-green-400 ring-offset-2' : ''}`}
    >
      <input
        type="radio"
        className="mt-1 mr-3"
        checked={selected}
        onChange={onSelect}
      />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium" style={{ color: "var(--navy)" }}>
            {level.name}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--cream)", color: "var(--muted)" }}>
            {level.value}
          </span>
          {isCurrent && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
              Nuvarande
            </span>
          )}
          {isDefault && !isCurrent && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium flex items-center gap-1">
              ★ Rekommenderad
            </span>
          )}
        </div>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          {level.description}
        </p>
      </div>
    </label>
  );

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--navy)", fontFamily: "var(--font-playfair)" }}>
        Sökinställningar
      </h1>
      <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
        Välj tröskelnivå för fuzzy-sökning. Högre nivå = striktare matchning.
      </p>

      {/* Explore Section */}
      <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-100 shadow-sm">
        <h2 className="text-lg font-semibold mb-4" style={{ color: "var(--navy)" }}>
          Utforska-sidan
        </h2>
        <div className="space-y-3">
          {DEFAULT_THRESHOLD_LEVELS.map((level) => (
            <LevelCard
              key={level.level}
              level={level}
              selected={exploreLevel === level.level}
              onSelect={() => setExploreLevel(level.level)}
              isCurrent={currentConfig.recommendedExploreLevel === level.level}
              isDefault={level.level === DEFAULT_RECOMMENDED_EXPLORE_LEVEL}
            />
          ))}
        </div>
      </div>

      {/* Feed Section */}
      <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-100 shadow-sm">
        <h2 className="text-lg font-semibold mb-4" style={{ color: "var(--navy)" }}>
          Flödessidan
        </h2>
        <div className="space-y-3">
          {DEFAULT_THRESHOLD_LEVELS.map((level) => (
            <LevelCard
              key={level.level}
              level={level}
              selected={feedLevel === level.level}
              onSelect={() => setFeedLevel(level.level)}
              isCurrent={currentConfig.recommendedFeedLevel === level.level}
              isDefault={level.level === DEFAULT_RECOMMENDED_FEED_LEVEL}
            />
          ))}
        </div>
      </div>



      {/* Buttons */}
      <div className="flex gap-3">
        {hasChanges && (
          <button
            onClick={handleReset}
            className="px-6 py-3 rounded-xl font-medium border-2 transition-all hover:bg-gray-50"
            style={{ borderColor: "var(--sand)", color: "var(--navy)" }}
          >
            Återställ
          </button>
        )}
        <button
          onClick={handleConfirm}
          disabled={!hasChanges}
          className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
            hasChanges 
              ? "text-white hover:opacity-90" 
              : "bg-gray-200 text-gray-500 cursor-not-allowed"
          }`}
          style={hasChanges ? { backgroundColor: "var(--blue)" } : {}}
        >
          {saved ? (
            <>
              <Check size={20} />
              Sparad!
            </>
          ) : (
            "Bekräfta ändringar"
          )}
        </button>
      </div>
    </div>
  );
}