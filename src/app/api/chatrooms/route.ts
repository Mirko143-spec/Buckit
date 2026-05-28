
import { db } from "@/db"
import { chatrooms, chatroomMembers } from "@/db/schema"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyJWT } from "@/lib/auth"
import { eq, desc } from "drizzle-orm"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get("auth_token")?.value

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const payload = await verifyJWT(token)
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userChatrooms = await db
    .select({
      id: chatrooms.id,
      bucketId: chatrooms.bucketId,
      members: chatrooms.members,
      isActive: chatrooms.isActive,
      createdAt: chatrooms.createdAt,
    })
    .from(chatrooms)
    .innerJoin(chatroomMembers, eq(chatroomMembers.roomId, chatrooms.id))
    .where(eq(chatroomMembers.userId, payload.userId))
    .orderBy(desc(chatrooms.createdAt))

  return NextResponse.json(userChatrooms)
}