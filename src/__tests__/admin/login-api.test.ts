import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindFirst = vi.fn();
const mockCookieSet = vi.fn();

const mockDb = {
  query: { users: { findFirst: mockFindFirst } },
};

vi.mock("@/db", () => ({ db: mockDb }));
vi.mock("bcryptjs", () => ({
  default: { compare: vi.fn().mockResolvedValue(true) },
}));
vi.mock("@/lib/auth", () => ({
  signJWT: vi.fn().mockResolvedValue("jwt-token"),
}));
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ set: mockCookieSet }),
}));

describe("login API", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should return 401 if user not found", async () => {
    mockFindFirst.mockResolvedValue(null);
    const { POST } = await import("@/app/api/(auth)/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "unknown@test.se", password: "Password1" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("should block inactive users", async () => {
    mockFindFirst.mockResolvedValue({ id: "1", email: "a@b.se", password: "hash", isActive: false, emailConfirmed: true });
    const { POST } = await import("@/app/api/(auth)/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@b.se", password: "Password1" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it("should block unconfirmed users", async () => {
    mockFindFirst.mockResolvedValue({ id: "1", email: "a@b.se", password: "hash", isActive: true, emailConfirmed: false });
    const { POST } = await import("@/app/api/(auth)/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@b.se", password: "Password1" }),
    });
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(403);
    expect(data.error).toContain("Bekräfta din e-post");
  });

  it("should allow confirmed active users", async () => {
    mockFindFirst.mockResolvedValue({ id: "1", email: "a@b.se", password: "hash", isActive: true, emailConfirmed: true });
    const { POST } = await import("@/app/api/(auth)/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@b.se", password: "Password1" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });
});
