import { db } from "@/db";
import { userBucketItems, globalBucketItems, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createActivityLog } from "./activity-logs";

export interface AdminBucketItem {
  id: string;
  userId: string;
  userName: string | null;
  itemId: string;
  itemTitle: string | null;
  description: string | null;
  minPeople: number | null;
  maxPeople: number | null;
  gender: string | null;
  location: string;
  minAge: number | null;
  maxAge: number | null;
  when: Date | null;
  status: string | null;
  createdAt: Date | null;
}

export async function getBucketItems(): Promise<AdminBucketItem[]> {
  const rows = await db
    .select({
      id: userBucketItems.id,
      userId: userBucketItems.userId,
      userName: users.name,
      itemId: userBucketItems.itemId,
      itemTitle: globalBucketItems.title,
      description: userBucketItems.description,
      minPeople: userBucketItems.minPeople,
      maxPeople: userBucketItems.maxPeople,
      gender: userBucketItems.gender,
      location: userBucketItems.location,
      minAge: userBucketItems.minAge,
      maxAge: userBucketItems.maxAge,
      when: userBucketItems.when,
      status: userBucketItems.status,
      createdAt: userBucketItems.createdAt,
    })
    .from(userBucketItems)
    .leftJoin(users, eq(userBucketItems.userId, users.id))
    .leftJoin(globalBucketItems, eq(userBucketItems.itemId, globalBucketItems.id))
    .orderBy(userBucketItems.createdAt);

  return rows;
}

export async function getBucketItemById(id: string): Promise<AdminBucketItem | null> {
  const rows = await db
    .select({
      id: userBucketItems.id,
      userId: userBucketItems.userId,
      userName: users.name,
      itemId: userBucketItems.itemId,
      itemTitle: globalBucketItems.title,
      description: userBucketItems.description,
      minPeople: userBucketItems.minPeople,
      maxPeople: userBucketItems.maxPeople,
      gender: userBucketItems.gender,
      location: userBucketItems.location,
      minAge: userBucketItems.minAge,
      maxAge: userBucketItems.maxAge,
      when: userBucketItems.when,
      status: userBucketItems.status,
      createdAt: userBucketItems.createdAt,
    })
    .from(userBucketItems)
    .leftJoin(users, eq(userBucketItems.userId, users.id))
    .leftJoin(globalBucketItems, eq(userBucketItems.itemId, globalBucketItems.id))
    .where(eq(userBucketItems.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function updateBucketItem(
  id: string,
  data: {
    description?: string | null;
    minPeople?: number | null;
    maxPeople?: number | null;
    gender?: "all" | "male" | "female" | "non_binary" | null;
    location?: string;
    minAge?: number | null;
    maxAge?: number | null;
    when?: Date | string | null;
    status?: "active" | "matched" | "expired" | null;
    itemId?: string;
    userId?: string;
  }
) {
  const [item] = await db
    .update(userBucketItems)
    .set({
      ...(data.description !== undefined && { description: data.description }),
      ...(data.minPeople !== undefined && { minPeople: data.minPeople }),
      ...(data.maxPeople !== undefined && { maxPeople: data.maxPeople }),
      ...(data.gender !== undefined && { gender: data.gender }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.minAge !== undefined && { minAge: data.minAge }),
      ...(data.maxAge !== undefined && { maxAge: data.maxAge }),
      ...(data.when !== undefined && data.when !== null && { when: typeof data.when === "string" ? new Date(data.when) : data.when }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.itemId !== undefined && { itemId: data.itemId }),
      ...(data.userId !== undefined && { userId: data.userId }),
    })
    .where(eq(userBucketItems.id, id))
    .returning();

  await createActivityLog({
    action: "UPDATE_BUCKET_ITEM",
    targetType: "bucket-item",
    targetId: id,
    details: data,
  });

  return item;
}

export async function deleteBucketItem(id: string) {
  await db.delete(userBucketItems).where(eq(userBucketItems.id, id));

  await createActivityLog({
    action: "DELETE_BUCKET_ITEM",
    targetType: "bucket-item",
    targetId: id,
  });
}
