import { db } from "@/db"
import { chatrooms, chatroomMembers, userProfiles, userBucketItems, globalBucketItems } from "@/db/schema"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyJWT } from "@/lib/auth"
import { eq } from "drizzle-orm"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies()
  const token = cookieStore.get("auth_token")?.value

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

  const members = await db
    .select({
      userId: chatroomMembers.userId,
      joinedAt: chatroomMembers.joinedAt,
      nickname: userProfiles.nickname,
      avatarUrl: userProfiles.avatarUrl,
    })
    .from(chatroomMembers)
    .leftJoin(userProfiles, eq(userProfiles.userId, chatroomMembers.userId))
    .where(eq(chatroomMembers.roomId, id))

  let activityTitle = null
  let location = null

  if (room.bucketId) {
    const activity = await db.query.userBucketItems.findFirst({
      where: eq(userBucketItems.id, room.bucketId),
    })

    if (activity) {
      const item = await db.query.globalBucketItems.findFirst({
        where: eq(globalBucketItems.id, activity.itemId),
      })
      activityTitle = item?.title
      location = activity.location
    }
  }

  return NextResponse.json({
    id: room.id,
    bucketId: room.bucketId,
    members: room.members,
    isActive: room.isActive,
    createdAt: room.createdAt,
    activityTitle,
    location,
    membersList: members,
  })
}