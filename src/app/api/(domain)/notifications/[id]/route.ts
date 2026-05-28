import { db } from "@/db";
import { notifications } from "@/db/schema";
import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth";
import { and, eq } from "drizzle-orm";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const currentUser = await getUserFromCookies();
  const userId = currentUser?.userId;

  if (!currentUser || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Scoping the WHERE by userId stops a user from deleting someone else's row.
  await db
    .delete(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));

  return NextResponse.json({ success: true });
}

export async function PATCH(_request: Request, { params }: RouteParams) {
  const currentUser = await getUserFromCookies();
  const userId = currentUser?.userId;

  if (!currentUser || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));

  return NextResponse.json({ success: true });
}
