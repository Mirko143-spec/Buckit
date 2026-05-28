import {
  getEmailSettingsFromDB,
  updateEmailSettingsInDB,
} from "@/admin/services/settings";

export interface EmailSettings {
  requireEmailConfirmation: boolean;
}

let cached: EmailSettings = { requireEmailConfirmation: true };

export async function getEmailSettings(): Promise<EmailSettings> {
  try {
    cached = await getEmailSettingsFromDB();
  } catch {
    // fallback to cached
  }
  return cached;
}

export async function updateEmailSettings(settings: Partial<EmailSettings>) {
  cached = { ...cached, ...settings };
  try {
    await updateEmailSettingsInDB(cached);
  } catch {
    // memory-only fallback
  }
}
