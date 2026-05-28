import { Category } from "@/db/enums";

export interface CategoryColors {
  accent: string;
}

const colorMap: Record<Category, CategoryColors> = {
  [Category.HANG]: {
    accent: "var(--navy)",
  },
  [Category.SPORT]: {
    accent: "var(--blue)",
  },
  [Category.EVENT]: {
    accent: "var(--sage)",
  },
   [Category.LIVE]: {
    accent: "#C4858D",
  },
};

const fallback: CategoryColors = {
  accent: "var(--blue)",
};

export function getCategoryColors(
  category: string | null | undefined,
): CategoryColors {
  if (!category) return fallback;
  return colorMap[category as Category] ?? fallback;
}
