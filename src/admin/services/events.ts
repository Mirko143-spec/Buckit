import { db } from "@/db";
import { globalBucketItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createActivityLog } from "./activity-logs";

export interface AdminEvent {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  subcategory: string | null;
  icon: string | null;
  parentId: string | null;
  level: number;
  createdAt: Date | null;
}

export async function getEvents(): Promise<AdminEvent[]> {
  return await db
    .select()
    .from(globalBucketItems)
    .orderBy(globalBucketItems.createdAt);
}

export async function getEventById(id: string): Promise<AdminEvent | null> {
  const rows = await db
    .select()
    .from(globalBucketItems)
    .where(eq(globalBucketItems.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function createEvent(data: {
  title: string;
  slug: string;
  category?: string | null;
  subcategory?: string | null;
  icon?: string | null;
  level?: number;
  parentId?: string | null;
}) {
  const [event] = await db
    .insert(globalBucketItems)
    .values({
      title: data.title,
      slug: data.slug,
      category: data.category ?? null,
      subcategory: data.subcategory ?? null,
      icon: data.icon ?? null,
      level: data.level ?? 0,
      parentId: data.parentId ?? null,
    })
    .returning();

  await createActivityLog({
    action: "CREATE_EVENT",
    targetType: "event",
    targetId: event.id,
    details: { title: data.title, slug: data.slug },
  });

  return event;
}

export async function updateEvent(
  id: string,
  data: {
    title?: string;
    slug?: string;
    category?: string | null;
    subcategory?: string | null;
    icon?: string | null;
    level?: number;
    parentId?: string | null;
  }
) {
  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.slug !== undefined) updateData.slug = data.slug;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.subcategory !== undefined) updateData.subcategory = data.subcategory;
  if (data.icon !== undefined) updateData.icon = data.icon;
  if (data.level !== undefined) updateData.level = data.level;
  if (data.parentId !== undefined) updateData.parentId = data.parentId;

  const [event] = await db
    .update(globalBucketItems)
    .set(updateData)
    .where(eq(globalBucketItems.id, id))
    .returning();

  await createActivityLog({
    action: "UPDATE_EVENT",
    targetType: "event",
    targetId: id,
    details: updateData,
  });

  return event;
}

export async function deleteEvent(id: string) {
  const [existing] = await db
    .select({ title: globalBucketItems.title })
    .from(globalBucketItems)
    .where(eq(globalBucketItems.id, id));

  await db.delete(globalBucketItems).where(eq(globalBucketItems.id, id));

  await createActivityLog({
    action: "DELETE_EVENT",
    targetType: "event",
    targetId: id,
    details: existing ? { title: existing.title } : undefined,
  });
}
