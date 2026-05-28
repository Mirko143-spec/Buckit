import { describe, it, expect, beforeEach } from "vitest";

const ORIGINAL_ENV = { ...process.env };

describe("admin config", () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("should load admin credentials from env", async () => {
    process.env.ADMIN_EMAIL = "test@admin.se";
    process.env.ADMIN_PASSWORD = "secret123";
    process.env.ADMIN_JWT_SECRET = "my-secret";

    const { ADMIN_CREDENTIALS } = await import("@/admin/config");
    expect(ADMIN_CREDENTIALS.email).toBe("test@admin.se");
    expect(ADMIN_CREDENTIALS.password).toBe("secret123");
  });
});
