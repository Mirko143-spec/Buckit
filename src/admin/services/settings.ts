import { db } from "@/db";
import { appSettings } from "@/db/schema";
import { eq } from "drizzle-orm";

const DEFAULT_SETTINGS = { requireEmailConfirmation: true };
let memoryFallback = { ...DEFAULT_SETTINGS };
let tableChecked = false;
let tableExists = false;

async function ensureTable(): Promise<boolean> {
  if (tableChecked) return tableExists;
  tableChecked = true;
  try {
    await db.select().from(appSettings).limit(1);
    tableExists = true;
  } catch {
    tableExists = false;
  }
  return tableExists;
}

export async function getEmailSettingsFromDB(): Promise<{ requireEmailConfirmation: boolean }> {
  if (!(await ensureTable())) return memoryFallback;

  try {
    const rows = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "email"))
      .limit(1);

    if (rows.length > 0) {
      const val = rows[0].value as { requireEmailConfirmation: boolean };
      memoryFallback = { ...memoryFallback, ...val };
      return memoryFallback;
    }

    return memoryFallback;
  } catch {
    return memoryFallback;
  }
}

export async function updateEmailSettingsInDB(data: { requireEmailConfirmation: boolean }): Promise<void> {
  memoryFallback = { ...memoryFallback, ...data };

  if (!(await ensureTable())) return;

  try {
    await db
      .insert(appSettings)
      .values({ key: "email", value: data })
      .onConflictDoUpdate({ target: appSettings.key, set: { value: data } });
  } catch {
    // table not ready, memory fallback is already updated
  }
}
