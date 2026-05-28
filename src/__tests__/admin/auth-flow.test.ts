import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Email templates ───────────────────────────────────────────────

describe("email templates", () => {
  it("welcomeEmail should contain user name and Buckit", async () => {
    const { welcomeEmail } = await import("@/lib/email");
    const { subject, html } = welcomeEmail("Anna");
    expect(subject).toContain("Anna");
    expect(html).toContain("Buckit");
    expect(html).toContain("Utforska aktiviteter");
  });

  it("confirmEmailEmail should contain verify link", async () => {
    const { confirmEmailEmail } = await import("@/lib/email");
    const { subject, html } = confirmEmailEmail("token-123");
    expect(subject).toContain("Bekräfta");
    expect(html).toContain("token-123");
  });

  it("resetPasswordEmail should explain why user got it", async () => {
    const { resetPasswordEmail } = await import("@/lib/email");
    const { subject, html } = resetPasswordEmail("token-456");
    expect(subject).toContain("Återställ");
    expect(html).toContain("har begärt");
    expect(html).toContain("1 timme");
  });
});

// ─── Email settings config ─────────────────────────────────────────

describe("email settings config", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("should default to requireEmailConfirmation=true", async () => {
    const { getEmailSettings } = await import("@/admin/config/email-settings");
    const settings = await getEmailSettings();
    expect(settings.requireEmailConfirmation).toBe(true);
  });

  it("should update email settings", async () => {
    const { getEmailSettings, updateEmailSettings } = await import("@/admin/config/email-settings");
    await updateEmailSettings({ requireEmailConfirmation: false });
    const settings1 = await getEmailSettings();
    expect(settings1.requireEmailConfirmation).toBe(false);
    await updateEmailSettings({ requireEmailConfirmation: true });
    const settings2 = await getEmailSettings();
    expect(settings2.requireEmailConfirmation).toBe(true);
  });
});

// ─── Password validation ───────────────────────────────────────────

describe("register validation", () => {
  it("should accept valid password", async () => {
    const { registerSchema } = await import("@/lib/validations");
    const result = registerSchema.safeParse({
      name: "Anna",
      email: "anna@test.se",
      password: "Password1",
      age: 25,
      gender: "Female" as const,
      location: "Stockholm",
    });
    expect(result.success).toBe(true);
  });

  it("should reject password shorter than 8", async () => {
    const { registerSchema } = await import("@/lib/validations");
    const result = registerSchema.safeParse({
      name: "Anna",
      email: "anna@test.se",
      password: "Pas1",
      age: 25,
      gender: "Female" as const,
      location: "Stockholm",
    });
    expect(result.success).toBe(false);
  });

  it("should reject password without uppercase", async () => {
    const { registerSchema } = await import("@/lib/validations");
    const result = registerSchema.safeParse({
      name: "Anna",
      email: "anna@test.se",
      password: "password1",
      age: 25,
      gender: "Female" as const,
      location: "Stockholm",
    });
    expect(result.success).toBe(false);
  });

  it("should reject password without lowercase", async () => {
    const { registerSchema } = await import("@/lib/validations");
    const result = registerSchema.safeParse({
      name: "Anna",
      email: "anna@test.se",
      password: "PASSWORD1",
      age: 25,
      gender: "Female" as const,
      location: "Stockholm",
    });
    expect(result.success).toBe(false);
  });

  it("should reject password without digit", async () => {
    const { registerSchema } = await import("@/lib/validations");
    const result = registerSchema.safeParse({
      name: "Anna",
      email: "anna@test.se",
      password: "Password",
      age: 25,
      gender: "Female" as const,
      location: "Stockholm",
    });
    expect(result.success).toBe(false);
  });

  it("should reject age under 18", async () => {
    const { registerSchema } = await import("@/lib/validations");
    const result = registerSchema.safeParse({
      name: "Anna",
      email: "anna@test.se",
      password: "Password1",
      age: 17,
      gender: "Female" as const,
      location: "Stockholm",
    });
    expect(result.success).toBe(false);
  });
});
