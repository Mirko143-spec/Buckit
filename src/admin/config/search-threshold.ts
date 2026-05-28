// Search threshold configuration for fuzzy search

export interface SearchThresholdLevel {
  level: number;
  name: string;
  description: string;
  value: number;
}

export interface SearchConfig {
  exploreThresholds: number[];
  feedThresholds: number[];
  recommendedExploreLevel: number;
  recommendedFeedLevel: number;
}

export const DEFAULT_THRESHOLD_LEVELS: SearchThresholdLevel[] = [
  {
    level: 1,
    name: "Hög",
    description: "Endast mycket lika sökningar. Färre förslag men högre precision.",
    value: 0.35,
  },
  {
    level: 2,
    name: "Medelhög",
    description: "Balans mellan precision och antal förslag. Rekommenderas för de flesta.",
    value: 0.25,
  },
  {
    level: 3,
    name: "Medellåg",
    description: "Fler förslag men med lägre likhet. Kan ge mer varierade resultat.",
    value: 0.20,
  },
  {
    level: 4,
    name: "Låg",
    description: "Inkluderar alla liknande sökningar. Kan visa mindre relevanta förslag.",
    value: 0.15,
  },
];

export const DEFAULT_EXPLORE_THRESHOLDS = [0.35, 0.25, 0.20];
export const DEFAULT_FEED_THRESHOLDS = [0.35, 0.25, 0.20];
export const DEFAULT_RECOMMENDED_EXPLORE_LEVEL = 2;
export const DEFAULT_RECOMMENDED_FEED_LEVEL = 2;

// Runtime config (could be stored in DB later)
let searchConfig: SearchConfig = {
  exploreThresholds: DEFAULT_EXPLORE_THRESHOLDS,
  feedThresholds: DEFAULT_FEED_THRESHOLDS,
  recommendedExploreLevel: DEFAULT_RECOMMENDED_EXPLORE_LEVEL,
  recommendedFeedLevel: DEFAULT_RECOMMENDED_FEED_LEVEL,
};

export function getSearchConfig(): SearchConfig {
  return searchConfig;
}

export function updateSearchConfig(newConfig: Partial<SearchConfig>) {
  searchConfig = { ...searchConfig, ...newConfig };
}

export function getExploreThresholds(): number[] {
  const baseValue = getThresholdValue(searchConfig.recommendedExploreLevel);
  const steps = [0, -0.05, -0.10];
  return steps.map(step => Math.max(0.05, baseValue + step));
}

export function getFeedThresholds(): number[] {
  const baseValue = getThresholdValue(searchConfig.recommendedFeedLevel);
  const steps = [0, -0.05, -0.10];
  return steps.map(step => Math.max(0.05, baseValue + step));
}

export function getThresholdValue(level: number): number {
  return DEFAULT_THRESHOLD_LEVELS.find(l => l.level === level)?.value ?? 0.20;
}