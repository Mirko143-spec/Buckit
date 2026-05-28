import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCookieStore = {
  set: vi.fn(),
  get: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue(mockCookieStore),
}));

vi.mock("@/admin/config", () => ({
  ADMIN_CREDENTIALS: { email: "admin@test.se", password: "admin123" },
}));

vi.mock("@/admin/auth", () => ({
  signAdminJWT: vi.fn().mockResolvedValue("admin-token"),
}));

vi.mock("@/admin/services/activity-logs", () => ({
  createActivityLog: vi.fn().mockResolvedValue({}),
}));

describe("admin auth API", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("POST /api/admin/login should return 200 on valid credentials", async () => {
    const { POST } = await import("@/app/api/admin/login/route");
    const req = new Request("http://localhost/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@test.se", password: "admin123" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });

  it("POST /api/admin/login should return 401 on invalid credentials", async () => {
    const { POST } = await import("@/app/api/admin/login/route");
    const req = new Request("http://localhost/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "wrong@test.se", password: "wrong" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });
});
