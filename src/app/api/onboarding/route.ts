import { NextResponse } from "next/server";
import { db } from "@/db";
import { userRelevanceScores } from "@/db/schema";
import { Category, SubCategory } from "@/db/enums";
import { sql } from "drizzle-orm";

const CATEGORY_MAP: Record<SubCategory, Category> = {
  [SubCategory.DRYCK]: Category.HANG,
  [SubCategory.MAT]: Category.HANG,
  [SubCategory.FIKA]: Category.HANG,
  [SubCategory.CHILL]: Category.HANG,
  [SubCategory.RACKETSPORT]: Category.SPORT,
  [SubCategory.LAGIDROTT]: Category.SPORT,
  [SubCategory.PRECISION]: Category.SPORT,
  [SubCategory.UTE_AVENTYR]: Category.SPORT,
  [SubCategory.MUSIK_SCEN]: Category.EVENT,
  [SubCategory.FILM_KONST]: Category.EVENT,
  [SubCategory.NOJE]: Category.EVENT,
  [SubCategory.LIVE_SPORT]: Category.EVENT,
  
};

export async function POST(req: Request) {
  try {
    const { userId, selectedInterests }: { userId: string, selectedInterests: SubCategory[] } = await req.json();

    if (!userId || !selectedInterests || selectedInterests.length === 0) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const scoresToUpdate: Record<string, number> = {};

    selectedInterests.forEach((sub) => {
      // +1 för SubCategory
      scoresToUpdate[sub] = (scoresToUpdate[sub] || 0) + 1;

      // +1 för tillhörande huvudkategori
      const mainCat = CATEGORY_MAP[sub];
      if (mainCat) {
        scoresToUpdate[mainCat] = (scoresToUpdate[mainCat] || 0) + 1;
      }
    });

    const insertPromises = Object.entries(scoresToUpdate).map(([tag, points]) => {
      return db
        .insert(userRelevanceScores)
        .values({
          userId,
          tagSlug: tag,
          score: points,
        })
        .onConflictDoUpdate({
          target: [userRelevanceScores.userId, userRelevanceScores.tagSlug],
          set: { 
            score: sql`${userRelevanceScores.score} + ${points}`,
            updatedAt: new Date() 
          },
        });
    });

    await Promise.all(insertPromises);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}