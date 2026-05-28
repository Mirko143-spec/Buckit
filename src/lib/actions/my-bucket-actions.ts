"use server"

import { bookmarks, userBucketItems, globalBucketItems, userProfiles, chatrooms, chatroomMembers, chatroomMessages } from "@/db/schema";
import { getUserFromCookies } from "@/lib/auth";
import { eq, and, count } from "drizzle-orm";
import { db } from "@/db";
import { revalidatePath } from "next/cache";
import { updateUserRelevance, RELEVANCE_WEIGHTS } from "@/lib/relevance";
import { emitToRoom } from "../socket-emitter";
import { createActivityLog } from "@/admin/services/activity-logs";

import { notifyUser } from "@/lib/notifications/notifyUser";
import { notificationPresets } from "@/lib/notifications/presets";

export async function toggleBookmark(bucketItemId: string) {

    const session = await getUserFromCookies();
    const userId = session?.userId;

    if (!userId) {
        console.log("FEL: Ingen userId hittades");
        return { error: "Du måste vara inloggad" };
    }

    // 1. Hämta inlägget
    const bucketItem = await db.query.userBucketItems.findFirst({
        where: eq(userBucketItems.id, bucketItemId),
    });

    // 2. Hämta sluggen manuellt (samma sätt som i din deltagande-funktion)
    let tagSlug = null;
    let itemData = null;
    if (bucketItem?.itemId) {
        itemData = await db.query.globalBucketItems.findFirst({
            where: eq(globalBucketItems.id, bucketItem.itemId),
        });
        tagSlug = itemData?.slug;
        console.log("Hittad tagSlug för bokmärke:", tagSlug);
    }

    const existing = await db.query.bookmarks.findFirst({
        where: and(
            eq(bookmarks.userId, userId),
            eq(bookmarks.userBucketItemId, bucketItemId)
        ),
    });

    try {
        if (existing) {
            console.log("Bokmärke finns, raderar...");
            await db.delete(bookmarks).where(eq(bookmarks.id, existing.id));
            
            if (tagSlug) {
                await updateUserRelevance(userId, tagSlug, RELEVANCE_WEIGHTS.UNBOOKMARK);
            }

            await createActivityLog({
                userId,
                action: "UNBOOKMARK",
                targetType: "bucket-item",
                targetId: bucketItemId,
            });

            revalidatePath("/bucket");
            revalidatePath("/");
            return { isBookmarked: false };
        } else {
            console.log("Skapar nytt bokmärke...");
            await db.insert(bookmarks).values({
                userId,
                userBucketItemId: bucketItemId,
            });

            if (tagSlug) {
                await updateUserRelevance(userId, tagSlug, RELEVANCE_WEIGHTS.BOOKMARK);
            }

            await createActivityLog({
                userId,
                action: "BOOKMARK",
                targetType: "bucket-item",
                targetId: bucketItemId,
            });

            await notifyUser(
                userId,
                notificationPresets.bookmarkedactivity(
                    itemData?.title ?? "aktiviteten",
                    bucketItemId,
                ),
            );

            revalidatePath("/bucket");
            revalidatePath("/");
            return { isBookmarked: true };
        }
    } catch (error) {
        console.error("KRASCH i toggleBookmark:", error);
        return { error: "Kunde inte uppdatera bokmärke" };
    }
}

export async function deleteBucketItem(id: string) {
    console.log("--- START: deleteBucketItem ---");
    const session = await getUserFromCookies();
    const userId = session?.userId;

    if (!userId) return { error: "Ej inloggad" };

    // Direkt ID-match — annars hitta via parentItemId (användaren anslutit sig till aktiviteten)
    let item = await db.query.userBucketItems.findFirst({
        where: and(eq(userBucketItems.id, id), eq(userBucketItems.userId, userId)),
    });

    if (!item) {
        item = await db.query.userBucketItems.findFirst({
            where: and(eq(userBucketItems.parentItemId, id), eq(userBucketItems.userId, userId)),
        });
    }

    if (!item) return { error: "Aktiviteten hittades inte" };

    const actualId = item.id;

    let tagSlug = null;
    if (item?.itemId) {
        const itemData = await db.query.globalBucketItems.findFirst({
            where: eq(globalBucketItems.id, item.itemId),
        });
        tagSlug = itemData?.slug;
    }

    try {
        await db.delete(userBucketItems).where(
            and(eq(userBucketItems.id, actualId), eq(userBucketItems.userId, userId))
        );

        // efter borttagning från userBucketItems, ta bort från chatroomMembers
        const chatroom = await db.query.chatrooms.findFirst({
            where: eq(chatrooms.bucketId, item?.parentItemId || id),  // ← använd parent
        });

        // Ta bort från chatroomMembers
        if (chatroom && item) 
            {
            await db.delete(chatroomMembers).where(
                and(
                    eq(chatroomMembers.roomId, chatroom.id),
                    eq(chatroomMembers.userId, userId)
                )
            );
            const userProfile = await db.query.userProfiles.findFirst({
                where: eq(userProfiles.userId, userId)
            });
            const userName = userProfile?.nickname || "Någon";
            // Skicka systemmeddelande + emit I ETT STEG
            const [newMessage] = await db.insert(chatroomMessages).values({
                roomId: chatroom.id,
                senderId: userId,
                message: `${userName} lämnade aktiviteten`,
                messageType: "system"
            }).returning();
            emitToRoom(chatroom.id, "receive_message", newMessage);

        // Uppdatera members
        const newCount = Math.max(0, chatroom.members - 1);
        await db
            .update(chatrooms)
            .set({ members: newCount })
            .where(eq(chatrooms.id, chatroom.id));

        //inaktivera chatten om inga medlemmar finns kvar
        if (newCount === 0) {
            await db
                .update(chatrooms)
                .set({ isActive: false })
                .where(eq(chatrooms.id, chatroom.id));
        }
    }
        if (tagSlug) {
            await updateUserRelevance(userId, tagSlug, -RELEVANCE_WEIGHTS.CREATE_EVENT);
        }

        // If this was a joined activity, check if the parent should revert to "active"
        if (item?.parentItemId) {
            const [{ value: remaining }] = await db
                .select({ value: count() })
                .from(userBucketItems)
                .where(eq(userBucketItems.parentItemId, item.parentItemId));

            const parent = await db.query.userBucketItems.findFirst({
                where: eq(userBucketItems.id, item.parentItemId),
            });

            if (parent && remaining < (parent.minPeople ?? 3) - 1) {
                await db
                    .update(userBucketItems)
                    .set({ status: "active" })
                    .where(eq(userBucketItems.id, item.parentItemId));

                await db
                    .update(userBucketItems)
                    .set({ status: "active" })
                    .where(eq(userBucketItems.parentItemId, item.parentItemId));
            }
        }

        revalidatePath("/bucket");
        revalidatePath("/");

        await createActivityLog({
            userId,
            action: "DELETE_BUCKET_ITEM",
            targetType: "bucket-item",
            targetId: id,
        });

        return { success: true };
    } catch (error) {
        console.error("KRASCH i deleteBucketItem:", error);
        return { error: "Kunde inte radera" };
    }
}