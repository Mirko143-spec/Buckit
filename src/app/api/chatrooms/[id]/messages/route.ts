import { db } from "@/db"
import { chatroomMessages, chatroomMembers, chatrooms, userProfiles, userBucketItems } from "@/db/schema"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyJWT } from "@/lib/auth"
import { eq, and, desc } from "drizzle-orm"
import { z } from "zod"
import { upsertChatNotification } from "@/lib/notifications/notifyUser"
import { emitToRoom } from "@/lib/socket-emitter"

const messageSchema = z.object({
  message: z.string().min(1).max(1000),
})

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies()
  let token = cookieStore.get("auth_token")?.value
  
  if (!token) {
    const authHeader = request.headers.get("authorization")
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.replace("Bearer ", "")
    }
  }

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const payload = await verifyJWT(token)
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  const room = await db.query.chatrooms.findFirst({
    where: eq(chatrooms.id, id),
  })

  if (!room) {
    return NextResponse.json({ error: "Chatroom not found" }, { status: 404 })
  }

  const isMember = await db.query.chatroomMembers.findFirst({
    where: and(
      eq(chatroomMembers.roomId, id),
      eq(chatroomMembers.userId, payload.userId)
    ),
  })

  if (!isMember) {
    return NextResponse.json({ error: "Not a member of this chatroom" }, { status: 403 })
  }

  const messages = await db
    .select({
      id: chatroomMessages.id,
      roomId: chatroomMessages.roomId,
      senderId: chatroomMessages.senderId,
      message: chatroomMessages.message,
      messageType: chatroomMessages.messageType,
      createdAt: chatroomMessages.createdAt,
      nickname: userProfiles.nickname,
      avatarUrl: userProfiles.avatarUrl,
    })
    .from(chatroomMessages)
    .leftJoin(userProfiles, eq(userProfiles.userId, chatroomMessages.senderId))
    .where(eq(chatroomMessages.roomId, id))
    .orderBy(desc(chatroomMessages.createdAt))
    .limit(50)

  return NextResponse.json(messages)
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies()
  let payload = null
  
  //först försök med cookie (vanlig browser-förfrågan)
  const token = cookieStore.get("auth_token")?.value
  if (token) {
    payload = await verifyJWT(token)
  }
  
  // Fallback: X-User-Id header (från socket-server)
  if (!payload) {
    const userIdHeader = request.headers.get("x-user-id")
    if (userIdHeader) {
      payload = { userId: userIdHeader, email: "socket-user" }
    }
  }

  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()
  const parsed = messageSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const room = await db.query.chatrooms.findFirst({
    where: eq(chatrooms.id, id),
  })

  if (!room) {
    return NextResponse.json({ error: "Chatroom not found" }, { status: 404 })
  }

  const isMember = await db.query.chatroomMembers.findFirst({
    where: and(
      eq(chatroomMembers.roomId, id),
      eq(chatroomMembers.userId, payload.userId)
    ),
  })

  if (!isMember) {
    return NextResponse.json({ error: "Not a member of this chatroom" }, { status: 403 })
  }

  const [newMessage] = await db
    .insert(chatroomMessages)
    .values({
      roomId: id,
      senderId: payload.userId,
      message: parsed.data.message,
    })
    .returning()
// Notifiera alla andra medlemmar i rummet
const members = await db.query.chatroomMembers.findMany({
  where: eq(chatroomMembers.roomId, id),
});

const senderProfile = await db.query.userProfiles.findFirst({
  where: eq(userProfiles.userId, payload.userId),
});

// Hämta aktivitetens titel för notisen
const bucketItem = room.bucketId
  ? await db.query.userBucketItems.findFirst({
      where: eq(userBucketItems.id, room.bucketId),
      with: { itemId: true },
    })
  : null;
const activityTitle = bucketItem?.itemId?.title ?? "aktiviteten";

for (const member of members) {
  if (!member.userId) continue;
  if (member.userId === payload.userId) continue; // hoppa över avsändaren

  await upsertChatNotification(
    member.userId,
    id,
    activityTitle,
    senderProfile?.nickname ?? "Någon",
    parsed.data.message.slice(0, 60),
  );

  // Trigga realtidsuppdatering av notisklockan
  emitToRoom(`user:${member.userId}`, "notification:new", {});
}
    const userProfile = await db.query.userProfiles.findFirst({
      where: eq(userProfiles.userId, payload.userId)
    });

  return NextResponse.json({ ...newMessage, nickname: userProfile?.nickname, avatarUrl: userProfile?.avatarUrl, }, { status: 201 })
}