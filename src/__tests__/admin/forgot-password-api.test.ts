import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindFirst = vi.fn();
const mockUpdateSet = vi.fn();
const mockUpdateWhere = vi.fn().mockResolvedValue(undefined);
const mockUpdate = vi.fn(() => ({ set: mockUpdateSet, where: mockUpdateWhere }));

vi.mock("@/db", () => ({ db: { query: { users: { findFirst: mockFindFirst } }, update: mockUpdate } }));
vi.mock("@/lib/email", () => ({
  sendEmail: vi.fn().mockResolvedValue(undefined),
  resetPasswordEmail: vi.fn().mockReturnValue({ subject: "Återställ", html: "<p>hej</p>" }),
}));
vi.mock("@/lib/tokens", () => ({
  generateToken: vi.fn().mockReturnValue("reset-token-123"),
  generateTokenExpiry: vi.fn().mockReturnValue(new Date(Date.now() + 3600000)),
}));

describe("forgot password API", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should return 200 even if email does not exist (security)", async () => {
    mockFindFirst.mockResolvedValue(null);
    const { POST } = await import("@/app/api/(auth)/auth/forgot-password/route");
    const req = new Request("http://localhost/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nonexistent@test.se" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });

  it("should save token and send email when user exists", async () => {
    mockFindFirst.mockResolvedValue({ id: "abc-123", name: "Anna", email: "anna@test.se" });
    mockUpdateSet.mockReturnThis();
    const { POST } = await import("@/app/api/(auth)/auth/forgot-password/route");
    const req = new Request("http://localhost/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "anna@test.se" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(mockUpdate).toHaveBeenCalled();
  });
});
