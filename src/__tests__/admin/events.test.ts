import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSelectChain = { from: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), orderBy: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue([]) };

vi.mock("@/db", () => ({
  db: { select: vi.fn(() => mockSelectChain), delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })), query: { globalBucketItems: { findMany: vi.fn(), findFirst: vi.fn() } } },
}));
vi.mock("@/db/schema", () => ({ globalBucketItems: {} }));

describe("admin events service", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should list events", async () => {
    mockSelectChain.orderBy.mockResolvedValue([]);

    const { getEvents } = await import("@/admin/services/events");
    const result = await getEvents();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should get event by id", async () => {
    mockSelectChain.limit.mockResolvedValue([]);

    const { getEventById } = await import("@/admin/services/events");
    const result = await getEventById("nonexistent");
    expect(result).toBeNull();
  });
});
