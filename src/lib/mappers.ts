import { globalBucketItems, userBucketItems, bookmarks } from "@/db/schema";
import type { InferSelectModel } from "drizzle-orm";
import { FeedItem } from "@/types/feed";

type UserRow = {
  id?: string | null;
  name?: string | null;
  profile?: {
    avatarUrl?: string | null;
    nickname?: string | null;
  } | null;
};

export type FeedChildRow = {
  id: string;
  user?: {
    id?: string | null;
    name?: string | null;
    profile?: {
      avatarUrl?: string | null;
    } | null;
  } | null;
};

export type FeedSourceRow = InferSelectModel<typeof userBucketItems> & {
  user?: UserRow | null;
  itemId?: InferSelectModel<typeof globalBucketItems> | null;
  children?: FeedChildRow[];
  parent?: {
    user?: UserRow | null;
    children?: FeedChildRow[];
  } | null;
  bookmarks?: InferSelectModel<typeof bookmarks>[];
};

export function mapToFeedItem(row: FeedSourceRow): FeedItem {
  const isGuest = !!row.parentItemId;
  const hostUser = isGuest ? row.parent?.user : row.user;
  const hostProfile = hostUser?.profile;

  // For hosted items, participants = direct children.
  // For joined items, participants = parent's other children (siblings).
  const participants = isGuest
    ? (row.parent?.children ?? []).map((child) => ({
        id: child.id,
        userId: child.user?.id ?? "",
        name: child.user?.name ?? "Okänd",
        avatarUrl: child.user?.profile?.avatarUrl ?? undefined,
      }))
    : (row.children ?? []).map((child) => ({
        id: child.id,
        userId: child.user?.id ?? "",
        name: child.user?.name ?? "Okänd",
        avatarUrl: child.user?.profile?.avatarUrl ?? undefined,
      }));

  return {
    id: row.id,
    userId: hostUser?.id ?? "",
    userName: hostProfile?.nickname ?? "Okänd",
    avatarUrl: hostProfile?.avatarUrl ?? undefined,
    title: row.itemId?.title ?? "Aktivitet",
    icon: row.itemId?.icon ?? "",
    category: row.itemId?.category ?? "",
    minPeople: row.minPeople ?? 3,
    maxPeople: row.maxPeople ?? null,
    minAge: row.minAge ?? 18,
    maxAge: row.maxAge,
    gender: row.gender === "non_binary" ? "non-binary" : (row.gender ?? "all"),
    location: row.location ?? "Stockholm",
    when: row.when ?? new Date(),
    description: row.description,
    createdAt: row.createdAt ?? new Date(),
    status: row.status ?? "active",
    participants,
    isGuest,
    isBookmarked: (row.bookmarks?.length ?? 0) > 0,
  };
}
