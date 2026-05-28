import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindFirst = vi.fn();
const mockUpdateSet = vi.fn();
const mockUpdateWhere = vi.fn().mockResolvedValue(undefined);
const mockUpdate = vi.fn(() => ({ set: mockUpdateSet, where: mockUpdateWhere }));

vi.mock("@/db", () => ({ db: { query: { users: { findFirst: mockFindFirst } }, update: mockUpdate } }));
vi.mock("bcryptjs", () => ({
  default: { hash: vi.fn().mockResolvedValue("$2a$10$newhash") },
}));

describe("reset password API", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should reject missing token", async () => {
    const { POST } = await import("@/app/api/(auth)/auth/reset-password/route");
    const req = new Request("http://localhost/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "", password: "NewPassword1" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("should reject expired token", async () => {
    mockFindFirst.mockResolvedValue({ id: "abc-123", email: "anna@test.se", resetPasswordToken: "expired", resetPasswordExpires: new Date(Date.now() - 3600000) });
    const { POST } = await import("@/app/api/(auth)/auth/reset-password/route");
    const req = new Request("http://localhost/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "expired", password: "NewPassword1" }),
    });
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.error).toContain("utgått");
  });

  it("should reset password with valid token", async () => {
    mockFindFirst.mockResolvedValue({ id: "abc-123", email: "anna@test.se", resetPasswordToken: "valid-token", resetPasswordExpires: new Date(Date.now() + 3600000) });
    mockUpdateSet.mockReturnThis();
    const { POST } = await import("@/app/api/(auth)/auth/reset-password/route");
    const req = new Request("http://localhost/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "valid-token", password: "NewPassword1" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });
});
