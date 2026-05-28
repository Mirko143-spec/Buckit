import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindFirst = vi.fn();
const mockUpdateWhere = vi.fn().mockResolvedValue(undefined);
const mockUpdateSet = vi.fn(() => ({ where: mockUpdateWhere }));
const mockUpdate = vi.fn(() => ({ set: mockUpdateSet }));

vi.mock("@/db", () => ({ db: { query: { users: { findFirst: mockFindFirst } }, update: mockUpdate } }));
vi.mock("@/lib/auth", () => ({
  signJWT: vi.fn().mockResolvedValue("jwt-token"),
  verifyJWT: vi.fn().mockResolvedValue(null),
}));
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ get: vi.fn(), set: vi.fn() }),
}));

describe("verify email API", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should require token", async () => {
    const { POST } = await import("@/app/api/(auth)/auth/verify-email/route");
    const req = new Request("http://localhost/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.error).toContain("Token");
  });

  it("should reject invalid token", async () => {
    mockFindFirst.mockResolvedValue(null);
    const { POST } = await import("@/app/api/(auth)/auth/verify-email/route");
    const req = new Request("http://localhost/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "invalid" }),
    });
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.error).toContain("Ogiltig");
  });

  it("should verify and auto-login user", async () => {
    mockFindFirst.mockResolvedValue({ id: "abc-123", name: "Anna", email: "anna@test.se", emailConfirmed: false, emailConfirmToken: "valid-token" });
    const { POST } = await import("@/app/api/(auth)/auth/verify-email/route");
    const req = new Request("http://localhost/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "valid-token" }),
    });
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.message).toContain("bekräftad");
    expect(data.user).toBeDefined();
  });
});
