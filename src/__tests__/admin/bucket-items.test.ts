import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSelectChain = { from: vi.fn().mockReturnThis(), leftJoin: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), orderBy: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue([]) };

vi.mock("@/db", () => ({
  db: { select: vi.fn(() => mockSelectChain), delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })), query: { userBucketItems: { findMany: vi.fn(), findFirst: vi.fn() } }, update: vi.fn(() => ({ set: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), returning: vi.fn().mockResolvedValue([undefined]) })) },
}));
vi.mock("@/db/schema", () => ({ userBucketItems: {}, users: {}, globalBucketItems: {} }));
vi.mock("@/admin/services/activity-logs", () => ({ createActivityLog: vi.fn().mockResolvedValue(undefined) }));

describe("admin bucket-items service", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should list bucket items", async () => {
    mockSelectChain.orderBy.mockResolvedValue([]);

    const { getBucketItems } = await import("@/admin/services/bucket-items");
    const result = await getBucketItems();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should get bucket item by id", async () => {
    mockSelectChain.limit.mockResolvedValue([]);

    const { getBucketItemById } = await import("@/admin/services/bucket-items");
    const result = await getBucketItemById("nonexistent");
    expect(result).toBeNull();
  });

  it("should delete bucket item", async () => {
    const { deleteBucketItem } = await import("@/admin/services/bucket-items");
    await expect(deleteBucketItem("abc-123")).resolves.not.toThrow();
  });
});
