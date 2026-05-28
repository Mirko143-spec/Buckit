import { db } from "@/db";
import { userRelevanceScores } from "@/db/schema";
import { sql, eq } from "drizzle-orm";


// Definiera vikter för olika beteenden (Issue #129)
export const RELEVANCE_WEIGHTS = {
  BOOKMARK: 3,    // Spara/Bokmärka
  CREATE_EVENT: 10, // Skapa eget event
  PARTICIPATE: 7, // Delta i ett event
  UNBOOKMARK: -3,  // Ta bort bokmärke (motsatta)
};

/**
 * Uppdaterar poäng för en specifik användare och tagg.
 * Kan anropas med positiva eller negativa poäng.
 */
export async function updateUserRelevance(
  userId: string, 
  tagSlug: string, 
  points: number
) {
  return await db
    .insert(userRelevanceScores)
    .values({
      userId,
      tagSlug,
      score: points < 0 ? 0 : points,
    })
    .onConflictDoUpdate({
      target: [userRelevanceScores.userId, userRelevanceScores.tagSlug],
      set: {
        score: sql`GREATEST(0, ${userRelevanceScores.score} + ${points})`,
        updatedAt: new Date(),
      },
    });
}

export async function decayUserRelevance(userId: string) {
  // Sänk alla poäng med 1% (multiplicera med 0.99)
  // Detta gör att gamla intressen sakta dör ut om man inte interagerar med dem
  await db
    .update(userRelevanceScores)
    .set({
      score: sql`${userRelevanceScores.score} * 0.99`,
      updatedAt: new Date(),
    })
    .where(eq(userRelevanceScores.userId, userId));
}