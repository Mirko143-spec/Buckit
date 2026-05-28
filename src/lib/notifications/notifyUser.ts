"use server";

import { db } from "@/db";
import { notifications, chatroomMessages } from "@/db/schema";
import { and, count, desc, eq, gt, notInArray } from "drizzle-orm";

type NotificationRow = {
  type: string;
  title: string;
  message: string;
  href?: string;
};

const NOTIFICATION_CAP = 100;

export async function notifyUser(userId: string, row: NotificationRow) {
  await db.insert(notifications).values({ userId, ...row });

  // Behåller bara de senaste 100 notiserna per användare
  const recent = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(NOTIFICATION_CAP);

  await db.delete(notifications).where(
    and(
      eq(notifications.userId, userId),
      notInArray(
        notifications.id,
        recent.map((r) => r.id),
      ),
    ),
  );
}

// Skapar eller uppdaterar en chattnotis per rum — en rad per rum, inte per meddelande
export async function upsertChatNotification(
  userId: string,
  roomId: string,
  activityTitle: string,
  senderName: string,
  preview: string,
) {
  // Finns det redan en oläst chattnotis för det här rummet?
  const existing = await db.query.notifications.findFirst({
    where: and(
      eq(notifications.userId, userId),
      eq(notifications.type, "chat.message"),
      eq(notifications.href, `/chat/${roomId}`),
      eq(notifications.isRead, false),
    ),
  });

  if (existing) {
    // Räkna meddelanden sedan notisen skapades för rätt räknare
    const messageCount = await db
      .select({ value: count() })
      .from(chatroomMessages)
      .where(
        and(
          eq(chatroomMessages.roomId, roomId),
          gt(chatroomMessages.createdAt, existing.createdAt ?? new Date(0)),
        ),
      );

    const total = (messageCount[0]?.value ?? 0) + 1;

    await db
      .update(notifications)
      .set({
        message: `${senderName}: "${preview}" · ${total} olästa`,
      })
      .where(eq(notifications.id, existing.id));
  } else {
    await db.insert(notifications).values({
      userId,
      type: "chat.message",
      title: `Nytt meddelande i ${activityTitle}`,
      message: `${senderName}: "${preview}"`,
      href: `/chat/${roomId}`,
    });
  }
}