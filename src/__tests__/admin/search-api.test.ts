import { describe, it, expect } from "vitest";

describe("search module config", () => {
  it("should have default threshold levels defined", async () => {
    const { DEFAULT_THRESHOLD_LEVELS } = await import("@/admin/config/search-threshold");
    expect(DEFAULT_THRESHOLD_LEVELS).toHaveLength(4);
    expect(DEFAULT_THRESHOLD_LEVELS[0].level).toBe(1);
  });

  it("should have getSearchConfig function", async () => {
    const { getSearchConfig } = await import("@/admin/config/search-threshold");
    const config = getSearchConfig();
    expect(config).toHaveProperty("exploreThresholds");
    expect(config).toHaveProperty("feedThresholds");
  });

  it("should have getThresholdValue function", async () => {
    const { getThresholdValue } = await import("@/admin/config/search-threshold");
    const value = getThresholdValue(1);
    expect(value).toBe(0.35);
  });
});