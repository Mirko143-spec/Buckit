"use server"

import { cookies } from "next/headers"
import { verifyJWT } from "@/lib/auth"
import { db } from "@/db"
import { userBucketItems, bookmarks, globalBucketItems, chatrooms, chatroomMembers, chatroomMessages, userProfiles } from "@/db/schema"
import { z } from "zod"
import { eq, count, and, or } from "drizzle-orm"
import { revalidatePath } from "next/cache";
import { notifyUser } from "@/lib/notifications/notifyUser"
import { notificationPresets } from "@/lib/notifications/presets"
import { updateUserRelevance, RELEVANCE_WEIGHTS } from "@/lib/relevance"
import { emitToRoom } from "@/lib/socket-emitter";
import { createActivityLog } from "@/admin/services/activity-logs";

const addToBucketSchema = z.object({
  itemId: z.string().uuid(),
  title: z.string(),
  description: z.string().optional().nullable(),
  minPeople: z.number().int().min(3).default(3),
  maxPeople: z.number().int().nullable().optional(),
  gender: z.enum(["all", "male", "female", "non_binary"]).default("all"),
  location: z.string(),
  minAge: z.number().int().min(18).default(18),
  maxAge: z.number().int().max(99).nullable().optional(),
  when: z.coerce.date({
    error: "Vänligen välj ett datum",
  }),
})

export type AddToBucketInput = z.infer<typeof addToBucketSchema>

const MAX_PER_ITEM = 3

export async function addToBucket(input: AddToBucketInput) {
  const cookieStore = await cookies()
  const token = cookieStore.get("auth_token")?.value

  if (!token) return { error: "Unauthorized" }

  const payload = await verifyJWT(token)
  if (!payload) return { error: "Unauthorized" }

  const parsed = addToBucketSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const [{ value }] = await db
    .select({ value: count() })
    .from(userBucketItems)
    .where(
      and(
        eq(userBucketItems.userId, payload.userId),
        eq(userBucketItems.itemId, parsed.data.itemId)
      )
    )

  if (value >= MAX_PER_ITEM) {
    return { error: "You can only add the same activity 3 times" }
  }

  const { title, ...bucketData } = parsed.data
  const [row] = await db
    .insert(userBucketItems)
    .values({ userId: payload.userId, ...bucketData, status: "active" })
    .returning()

  // Vi hämtar slug från globalBucketItems eftersom tagSlug i relevans-tabellen matchar slugs
  const itemData = await db.query.globalBucketItems.findFirst({
    where: eq(globalBucketItems.id, parsed.data.itemId),
  });

  if (itemData?.slug) {
    await updateUserRelevance(payload.userId, itemData.slug, RELEVANCE_WEIGHTS.CREATE_EVENT);
  }

  await notifyUser(
    payload.userId,
    notificationPresets.bucketItemAdded(title, row.id),
  )

  await createActivityLog({
    userId: payload.userId,
    action: "CREATE_BUCKET_ITEM",
    targetType: "bucket-item",
    targetId: row.id,
    details: { title, itemId: parsed.data.itemId },
  });

  return { data: row }
}

export async function joinActivityFromFeed(originalPostId: string) {
  const session = await cookies()
  const token = session.get("auth_token")?.value
  
  if (!token) return { error: "Du måste vara inloggad" };

  const payload = await verifyJWT(token)
  if (!payload) return { error: "Du måste vara inloggad" };

  const userId = payload.userId;

  const original = await db.query.userBucketItems.findFirst({
    where: eq(userBucketItems.id, originalPostId),
  })

  if (!original) return { error: "Inlägget hittades inte." };

  const existing = await db.query.userBucketItems.findFirst({
    where: and(
      eq(userBucketItems.userId, userId),
      eq(userBucketItems.parentItemId, original.id)
    ),
  });

  if (existing) return { error: "Du har redan denna aktivitet i din bucket!" };

  const currentParticipants = await db
    .select({value: count()})
    .from(userBucketItems)
    .where(eq(userBucketItems.parentItemId, original.id))

  const currentCount = currentParticipants[0].value

  if(original.maxPeople !== null && currentCount + 2 > original.maxPeople) {
    return {error: "Aktiviteten är fullbokad!"}
  }

  try {
    await db.insert(userBucketItems).values({
      userId: userId,
      itemId: original.itemId, 
      parentItemId: original.id,     
      description: original.description,           
      minPeople: original.minPeople,
      maxPeople: original.maxPeople,
      gender: original.gender,
      location: original.location,
      minAge: original.minAge,
      maxAge: original.maxAge,
      when: original.when,
      status: "active",
           
    });
        // --- IMPLEMENTATION HÄR ---
    const itemData = await db.query.globalBucketItems.findFirst({
      where: eq(globalBucketItems.id, original.itemId),
    });

    if (itemData?.slug) {
      await updateUserRelevance(userId, itemData.slug, RELEVANCE_WEIGHTS.PARTICIPATE);
    }

    if (currentCount + 2 >= (original.minPeople ?? 3)) {
      // kolla om chatrum redan finns
      const existingChatroom = await db.query.chatrooms.findFirst({
        where: eq(chatrooms.bucketId, original.id)
      });
      if (existingChatroom) {
        await db.insert(chatroomMembers).values({
          roomId: existingChatroom.id,
          userId: userId,
        });

        // Skicka systemmeddelande vid join till existande rum
        const userProfile = await db.query.userProfiles.findFirst({
          where: eq(userProfiles.userId, userId)
        });
        const userName = userProfile?.nickname || "Någon";

        const [newMessage] = await db.insert(chatroomMessages).values({
          roomId: existingChatroom.id,
          senderId: userId,
          message: `${userName} anslöt sig till aktiviteten!`,
          messageType: "system"
        }).returning();

  // uppdatera medlemsräkningen i chattrumet
        emitToRoom(existingChatroom.id, "receive_message", newMessage);
        // Uppdatera medlemsräkningen i chattrumet
        await db.update(chatrooms)
          .set({ members: currentCount + 2, isActive: true })
          .where(eq(chatrooms.id, existingChatroom.id));
      } else {
        // skapa chattrum om tillräckligt med användare ansluter
        const [chatroom] = await db.insert(chatrooms).values({
          bucketId: original.id,
          members: currentCount + 2,
          isActive: true,
        }).returning();

        //hämta alla medlemmar + owner
        const allMembers = await db
          .select({ userId: userBucketItems.userId })
          .from(userBucketItems)
          .where(
            or(
              eq(userBucketItems.id, original.id),
              eq(userBucketItems.parentItemId, original.id)
            )
          );

        // Lägg till alla medlemmar i "chatroom members"
        for (const member of allMembers) {
          await db.insert(chatroomMembers).values({
            roomId: chatroom.id,
            userId: member.userId,
          });
        }

        // Skicka live-uppdatering av chatten till alla i rummet 
        const newMessage = await db.insert(chatroomMessages).values({
          roomId: chatroom.id,
          senderId: userId,
          message: "Chattrum skapades. Välkommen till chatten!",
          messageType: "system",
        }).returning();

        emitToRoom(chatroom.id, "receive_message", newMessage[0]);

// Skicka notis till alla medlemmar
        const activityTitle = itemData?.title || original.description || "Aktiviteten";
        for (const member of allMembers) {
          await notifyUser(member.userId, notificationPresets.chatRoomCreated(
            activityTitle,
            "/chat/" + chatroom.id
          ));
        }
      }

      await db
        .update(userBucketItems)
        .set({status: "matched"})
        .where(eq(userBucketItems.id, original.id))

      await db
        .update(userBucketItems)
        .set({status: "matched"})
        .where(eq(userBucketItems.parentItemId, original.id))
    }


    // Remove bookmark for this activity if one exists
    await db.delete(bookmarks).where(
      and(
        eq(bookmarks.userId, userId),
        eq(bookmarks.userBucketItemId, originalPostId)
      )
    );

    revalidatePath("/");
    revalidatePath("/bucket");

    await createActivityLog({
      userId: userId,
      action: "JOIN_BUCKET_ITEM",
      targetType: "bucket-item",
      targetId: originalPostId,
      details: { joinedItemId: original.itemId },
    });

    return { success: true};
  } catch (error) {
    console.error("CATCH: ", error)
    return { error: "Kunde inte spara till din bucket."};
  }
}
