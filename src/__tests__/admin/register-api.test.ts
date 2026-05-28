import { describe, it, expect, vi, beforeEach } from "vitest";

const mockReturning = vi.fn();
const mockInsert = vi.fn(() => ({ values: vi.fn().mockReturnThis(), returning: mockReturning }));

const mockDb = {
  insert: mockInsert,
};

vi.mock("@/db", () => ({ db: mockDb }));
vi.mock("bcryptjs", () => ({
  default: { hash: vi.fn().mockResolvedValue("$2a$10$hashed") },
}));
vi.mock("@/lib/tokens", () => ({
  generateToken: vi.fn().mockReturnValue("confirm-token-123"),
}));
vi.mock("@/lib/email", () => ({
  confirmEmailEmail: vi.fn().mockReturnValue({ subject: "Bekräfta", html: "<p>hej</p>" }),
  sendEmail: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/admin/config/email-settings", () => ({
  getEmailSettings: vi.fn().mockReturnValue({ requireEmailConfirmation: true }),
}));

describe("register API", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should return requiresEmailConfirmation when setting is on", async () => {
    mockReturning
      .mockResolvedValueOnce([{ id: "new-id", name: "Anna", email: "anna@test.se" }])
      .mockResolvedValueOnce([{ userId: "new-id", nickname: "Anna", age: 25, gender: "Female", location: "Stockholm" }]);
    const { POST } = await import("@/app/api/(auth)/auth/register/route");
    const req = new Request("http://localhost/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Anna", email: "anna@test.se", password: "Password1",
        age: 25, gender: "Female", location: "Stockholm",
      }),
    });
    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.requiresEmailConfirmation).toBe(true);
  });
});
