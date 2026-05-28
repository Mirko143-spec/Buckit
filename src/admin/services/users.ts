import { db } from "@/db";
import {
  users,
  userProfiles,
  userBucketItems,
  userRelevanceScores,
  userIcons,
  notifications,
  bookmarks,
} from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createActivityLog } from "./activity-logs";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date | null;
  isActive: boolean;
  emailConfirmed: boolean;
  profile: {
    nickname: string | null;
    age: number | null;
    gender: string | null;
    location: string | null;
    avatarUrl: string | null;
    bio: string | null;
  } | null;
}

export async function getUsers(): Promise<AdminUser[]> {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      isActive: users.isActive,
      emailConfirmed: users.emailConfirmed,
      profileNickname: userProfiles.nickname,
      profileAge: userProfiles.age,
      profileGender: userProfiles.gender,
      profileLocation: userProfiles.location,
      profileAvatarUrl: userProfiles.avatarUrl,
      profileBio: userProfiles.bio,
    })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .orderBy(users.createdAt);

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    createdAt: r.createdAt,
    isActive: r.isActive,
    emailConfirmed: r.emailConfirmed,
    profile: r.profileNickname
      ? {
          nickname: r.profileNickname,
          age: r.profileAge,
          gender: r.profileGender,
          location: r.profileLocation,
          avatarUrl: r.profileAvatarUrl,
          bio: r.profileBio,
        }
      : null,
  }));
}

export async function getUserById(id: string): Promise<AdminUser | null> {
  const row = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      isActive: users.isActive,
      emailConfirmed: users.emailConfirmed,
      profileNickname: userProfiles.nickname,
      profileAge: userProfiles.age,
      profileGender: userProfiles.gender,
      profileLocation: userProfiles.location,
      profileAvatarUrl: userProfiles.avatarUrl,
      profileBio: userProfiles.bio,
    })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(eq(users.id, id))
    .limit(1);

  if (row.length === 0) return null;

  const r = row[0];
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    createdAt: r.createdAt,
    isActive: r.isActive,
    emailConfirmed: r.emailConfirmed,
    profile: r.profileNickname
      ? {
          nickname: r.profileNickname,
          age: r.profileAge,
          gender: r.profileGender,
          location: r.profileLocation,
          avatarUrl: r.profileAvatarUrl,
          bio: r.profileBio,
        }
      : null,
  };
}

export async function createUser(data: {
  name: string;
  email: string;
  password: string;
  age?: number;
  gender?: string;
  location?: string;
}) {
  const hashed = await bcrypt.hash(data.password, 10);
  const [user] = await db
    .insert(users)
    .values({ name: data.name, email: data.email, password: hashed })
    .returning({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt });

  if (data.age && data.gender && data.location) {
    await db.insert(userProfiles).values({
      userId: user.id,
      nickname: data.name,
      age: data.age,
      gender: data.gender,
      location: data.location,
    });
  }

  await createActivityLog({
    action: "CREATE_USER",
    targetType: "user",
    targetId: user.id,
    details: { name: data.name, email: data.email },
  });

  return user;
}

export async function updateUser(
  id: string,
  data: { name?: string; email?: string; password?: string; isActive?: boolean; emailConfirmed?: boolean }
) {
  const updateData: Record<string, string | boolean> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 10);
  }
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.emailConfirmed !== undefined) updateData.emailConfirmed = data.emailConfirmed;
  const [user] = await db
    .update(users)
    .set(updateData)
    .where(eq(users.id, id))
    .returning({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt });

  await createActivityLog({
    action: "UPDATE_USER",
    targetType: "user",
    targetId: id,
    details: updateData,
  });

  return user;
}

export async function deleteUser(id: string) {
  const userBucketItemIds = await db
    .select({ id: userBucketItems.id })
    .from(userBucketItems)
    .where(eq(userBucketItems.userId, id));

  const ids = userBucketItemIds.map((r) => r.id);

  if (ids.length > 0) {
    await db.delete(bookmarks).where(inArray(bookmarks.userBucketItemId, ids));
    await db.delete(userBucketItems).where(eq(userBucketItems.userId, id));
  }

  await db.delete(userRelevanceScores).where(eq(userRelevanceScores.userId, id));
  await db.delete(userIcons).where(eq(userIcons.userId, id));
  await db.delete(notifications).where(eq(notifications.userId, id));
  await db.delete(userProfiles).where(eq(userProfiles.userId, id));
  await db.delete(users).where(eq(users.id, id));

  await createActivityLog({
    action: "DELETE_USER",
    targetType: "user",
    targetId: id,
  });
}
