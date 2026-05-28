import { describe, it, expect, vi, beforeEach } from "vitest";

const mockQuery = {
  users: { findFirst: vi.fn(), findMany: vi.fn() },
};

const mockSelectChain = { from: vi.fn().mockReturnThis(), leftJoin: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), orderBy: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue([]) };
const mockInsertChain = { values: vi.fn().mockReturnThis(), returning: vi.fn().mockResolvedValue([]) };

const mockDb = {
  query: mockQuery,
  select: vi.fn(() => mockSelectChain),
  insert: vi.fn(() => mockInsertChain),
  delete: vi.fn(() => ({ where: vi.fn().mockResolvedValue(undefined) })),
};

vi.mock("@/db", () => ({ db: mockDb }));
vi.mock("@/db/schema", () => ({ users: {}, userProfiles: {}, bookmarks: {}, userBucketItems: {}, userRelevanceScores: {}, userIcons: {}, notifications: {} }));

describe("admin users service", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should get all users", async () => {
    mockSelectChain.orderBy.mockResolvedValue([]);

    const { getUsers } = await import("@/admin/services/users");
    const result = await getUsers();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should get user by id", async () => {
    mockSelectChain.limit.mockResolvedValue([{ id: "abc-123", name: "Test", email: "test@test.com", createdAt: new Date() }]);

    const { getUserById } = await import("@/admin/services/users");
    const result = await getUserById("abc-123");
    expect(result?.email).toBe("test@test.com");
  });
});
