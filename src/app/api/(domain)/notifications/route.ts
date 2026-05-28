import { db } from "@/db";
import { notifications } from "@/db/schema";
import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth"
import { desc, eq } from "drizzle-orm";

// POST - Skapa ny notifikation
export async function POST(request: Request) {

  // skapa ny notifikation
  const body = await request.json()
  
  const { userId, type, title, isRead, message } = body;

  const newNotification = await db.insert(notifications).values({
    userId,
    type,
    title,
    isRead,
    message
  }).returning();
  
  return NextResponse.json(newNotification[0], { status: 201 });
}

// GET - Hämta notifikationer från en individ
export async function GET() {
  
  const currentUser = await getUserFromCookies();
  const userId = currentUser?.userId; 
  
  if (!currentUser || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userNotifications = await db.select({
      id: notifications.id,
      type: notifications.type,
      title: notifications.title,
      message: notifications.message,
      href: notifications.href,
      isRead: notifications.isRead,
      createdAt: notifications.createdAt,
    })
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))

    return NextResponse.json(userNotifications)
  
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 })
  }
}