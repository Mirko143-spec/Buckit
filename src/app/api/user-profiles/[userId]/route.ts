import { db } from "@/db";
import { userProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { userProfilePatchSchema } from "@/lib/validations";

// GET metod
export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  
  const profile = await db
    .select({
      userId: userProfiles.userId,
      nickname: userProfiles.nickname,
      avatarUrl: userProfiles.avatarUrl,
      bio: userProfiles.bio,
      createdAt: userProfiles.createdAt,
      updatedAt: userProfiles.updatedAt,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  if (!profile.length) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  return NextResponse.json(profile[0]);
}

// Patch metod
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  //Zod validering
  const result = userProfilePatchSchema.safeParse(await request.json());
  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid data", issues: result.error.issues },
      { status: 400 }
    );
  }
  const { nickname, avatarUrl, bio } = result.data;
  const updateFields: Record<string, unknown> = {};
  
  if (nickname !== undefined) updateFields.nickname = nickname;
  if (avatarUrl !== undefined) updateFields.avatarUrl = avatarUrl;
  if (bio !== undefined) updateFields.bio = bio;
  updateFields.updatedAt = new Date();
  const updated = await db
    .update(userProfiles)
    .set(updateFields)
    .where(eq(userProfiles.userId, userId))
    .returning();
  if (!updated.length) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  return NextResponse.json(updated[0]);
}