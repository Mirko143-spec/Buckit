import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/db", () => ({
  db: {
    select: vi.fn(() => ({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      }),
    })),
    query: { userBucketItems: { findMany: vi.fn().mockResolvedValue([]) } },
  },
}));

vi.mock("@/db/schema", () => ({
  globalBucketItems: { id: {}, title: {}, category: {}, subcategory: {}, icon: {} },
  userBucketItems: {},
}));

describe("search service", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should return correct structure", async () => {
    const { searchActivities } = await import("@/lib/search");
    const result = await searchActivities("");
    expect(result).toHaveProperty("results");
    expect(result).toHaveProperty("suggestions");
    expect(Array.isArray(result.results)).toBe(true);
    expect(Array.isArray(result.suggestions)).toBe(true);
  });

  it("should handle empty string", async () => {
    const { searchActivities } = await import("@/lib/search");
    const result = await searchActivities("");
    expect(result.results).toEqual([]);
    expect(result.suggestions).toEqual([]);
  });

  it("should handle whitespace-only string", async () => {
    const { searchActivities } = await import("@/lib/search");
    const result = await searchActivities("   ");
    expect(result.results).toEqual([]);
    expect(result.suggestions).toEqual([]);
  });

  it("should handle null input gracefully", async () => {
    const { searchActivities } = await import("@/lib/search");
    const result = await searchActivities(null as unknown as string);
    expect(result.results).toEqual([]);
    expect(result.suggestions).toEqual([]);
  });

  it("should handle undefined input", async () => {
    const { searchActivities } = await import("@/lib/search");
    const result = await searchActivities(undefined as unknown as string);
    expect(result.results).toEqual([]);
    expect(result.suggestions).toEqual([]);
  });
});