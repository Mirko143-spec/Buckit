import { describe, it, expect, vi, beforeEach } from "vitest";

const mockWhere = vi.fn().mockReturnThis();
const mockSet = vi.fn().mockReturnThis();
const mockInsertChain = {
  values: vi.fn().mockReturnThis(),
  onConflictDoUpdate: vi.fn().mockResolvedValue(undefined),
};

const mockDb = {
  insert: vi.fn(() => mockInsertChain),
  update: vi.fn(() => ({ set: mockSet, where: mockWhere })),
  execute: vi.fn().mockResolvedValue([]),
  query: {
    globalBucketItems: { findFirst: vi.fn() },
  },
};

vi.mock("@/db", () => ({ db: mockDb }));
vi.mock("@/db/schema", () => ({ userRelevanceScores: {}, globalBucketItems: {} }));

describe("relevance", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should export weights", async () => {
    const { RELEVANCE_WEIGHTS } = await import("@/lib/relevance");
    expect(RELEVANCE_WEIGHTS.BOOKMARK).toBe(3);
    expect(RELEVANCE_WEIGHTS.CREATE_EVENT).toBe(10);
    expect(RELEVANCE_WEIGHTS.PARTICIPATE).toBe(7);
    expect(RELEVANCE_WEIGHTS.UNBOOKMARK).toBe(-3);
  });

  it("updateUserRelevance should upsert a single score", async () => {
    const { updateUserRelevance, RELEVANCE_WEIGHTS } = await import("@/lib/relevance");
    await updateUserRelevance("user-1", "Hänga", RELEVANCE_WEIGHTS.BOOKMARK);

    expect(mockDb.insert).toHaveBeenCalledOnce();
  });

  it("should call decayUserRelevance", async () => {
    const { decayUserRelevance } = await import("@/lib/relevance");
    await decayUserRelevance("user-1");

    expect(mockDb.update).toHaveBeenCalledOnce();
    expect(mockSet).toHaveBeenCalledOnce();
    expect(mockWhere).toHaveBeenCalledOnce();
  });
});
