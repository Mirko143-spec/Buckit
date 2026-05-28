import { db } from "@/db";
import { activityLogs, users } from "@/db/schema";
import { eq, desc, gte, lte, and, sql, inArray } from "drizzle-orm";

export interface ActivityLog {
  id: string;
  userId: string | null;
  adminId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: Record<string, unknown> | null;
  createdAt: Date | null;
  userName?: string | null;
  adminName?: string | null;
}

export async function getActivityLogs(options: {
  limit?: number;
  offset?: number;
  action?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}): Promise<{ logs: ActivityLog[]; total: number }> {
  const { limit = 50, offset = 0, action, userId, startDate, endDate, search } = options;

  const conditions = [];

  if (action && action.length > 0) {
    conditions.push(inArray(activityLogs.action, action.split(",")));
  }
  if (userId) conditions.push(eq(activityLogs.userId, userId));
  if (startDate) conditions.push(gte(activityLogs.createdAt, startDate));
  if (endDate) conditions.push(lte(activityLogs.createdAt, endDate));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: activityLogs.id,
      userId: activityLogs.userId,
      adminId: activityLogs.adminId,
      action: activityLogs.action,
      targetType: activityLogs.targetType,
      targetId: activityLogs.targetId,
      details: activityLogs.details,
      createdAt: activityLogs.createdAt,
      userName: users.name,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .where(where)
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(activityLogs)
    .where(where);

  return { logs: rows as ActivityLog[], total: Number(count) };
}

export async function createActivityLog(data: {
  userId?: string;
  adminId?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  const [log] = await db
    .insert(activityLogs)
    .values({
      userId: data.userId ?? null,
      adminId: data.adminId ?? null,
      action: data.action,
      targetType: data.targetType ?? null,
      targetId: data.targetId ?? null,
      details: data.details ?? null,
      ipAddress: data.ipAddress ?? null,
    })
    .returning();

  return log;
}

export const LOG_ACTIONS = {
  // User actions
  CREATE_USER: "CREATE_USER",
  UPDATE_USER: "UPDATE_USER",
  DELETE_USER: "DELETE_USER",
  // Event actions
  CREATE_EVENT: "CREATE_EVENT",
  UPDATE_EVENT: "UPDATE_EVENT",
  DELETE_EVENT: "DELETE_EVENT",
  // Bucket item actions
  CREATE_BUCKET_ITEM: "CREATE_BUCKET_ITEM",
  UPDATE_BUCKET_ITEM: "UPDATE_BUCKET_ITEM",
  DELETE_BUCKET_ITEM: "DELETE_BUCKET_ITEM",
  // Auth
  ADMIN_LOGIN: "ADMIN_LOGIN",
  ADMIN_LOGOUT: "ADMIN_LOGOUT",
} as const;