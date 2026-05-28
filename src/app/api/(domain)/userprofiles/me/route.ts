import { db } from "@/db";
import { userProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { userProfilePatchSchema, userProfileCreateSchema } from "@/lib/validations";
import { getUserFromCookies } from "@/lib/auth";


// POST - Skapa ny user profile
export async function POST(request: Request) {

  // Hämtar userId från cookies
  const currentUser = await getUserFromCookies();
  const userId = currentUser?.userId; 

  if (!currentUser || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // kontrollera om en profile redan finns för userId
  const existingProfile = await db.query.userProfiles.findFirst({
    where: eq(userProfiles.userId, userId)
  });

  if (existingProfile) {
    return NextResponse.json({ error: "Profile already exists" }, { status: 400 });
  }

  // Zod validering
  const result = userProfileCreateSchema.safeParse(await request.json());
  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid data", issues: result.error.issues },
      { status: 400 }
    );
  }

  // skapa ny profile
  const { nickname, age, gender, location, avatarUrl, bio } = result.data;

  const newProfile = await db.insert(userProfiles).values({
    userId,
    nickname,
    age,
    gender,
    location,
    avatarUrl: avatarUrl || null,
    bio: bio || null,
  }).returning();
  
  return NextResponse.json(newProfile[0], { status: 201 });
}

// GET metod
export async function GET() {
  
  const currentUser = await getUserFromCookies();
  const userId = currentUser?.userId; 

  if (!currentUser || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  // Hämta profile
  const profile = await db
    .select({
      userId: userProfiles.userId,
      nickname: userProfiles.nickname,
      avatarUrl: userProfiles.avatarUrl,
      age: userProfiles.age,
      gender: userProfiles.gender,
      location: userProfiles.location,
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
export async function PATCH(request: Request) {

  // Hämtar userId från cookies
  const currentUser = await getUserFromCookies();
  const userId = currentUser?.userId; 

  if (!currentUser || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  //Zod validering
  const result = userProfilePatchSchema.safeParse(await request.json());
  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid data", issues: result.error.issues },
      { status: 400 }
    );
  }

  const { nickname, gender, location, avatarUrl, bio } = result.data;

  // skapar ett objekt med de fält som ska uppdateras
  const updateFields: Record<string, unknown> = {};
  
  if (nickname !== undefined) updateFields.nickname = nickname;
  if (gender !== undefined) updateFields.gender = gender;
  if (location !== undefined) updateFields.location = location;
  if (avatarUrl !== undefined) updateFields.avatarUrl = avatarUrl;
  if (bio !== undefined) updateFields.bio = bio;
  updateFields.updatedAt = new Date();

  // Uppdatera profile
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