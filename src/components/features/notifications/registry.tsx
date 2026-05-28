"use client";

import type { ReactNode } from "react";
import {
  BellIcon,
  BookmarkPlusIcon,
  HeartIcon,
  InfoIcon,
  MessageCircleIcon,
  UsersIcon,
  BookmarkIcon
} from "lucide-react";


export interface NotificationRenderer {
  icon: ReactNode;
  groupLabel?: string;
}
//groupLabel är en drop down som stackar notifikationer
const registry: Record<string, NotificationRenderer> = {
  "bucket.itemAdded": { icon: <BookmarkPlusIcon className="size-4" /> },
  "activity.matched": { icon: <HeartIcon className="size-4" /> },
  "activity.joined": { icon: <UsersIcon className="size-4" /> },
  "chatroom.created": { icon: <MessageCircleIcon className="size-4" /> },
  "bookmark.added": { icon: <BookmarkIcon className="size-4" />, groupLabel: "Bokmarkerade" },
  system: { icon: <InfoIcon className="size-4" /> },
  chat: { icon: <MessageCircleIcon className="size-4" /> },
};

const fallback: NotificationRenderer = {
  icon: <BellIcon className="size-4" />,
};

export function registerNotificationKind(kind: string, renderer: NotificationRenderer) {
  registry[kind] = renderer;
}

export function getRenderer(kind: string): NotificationRenderer {
  return registry[kind] ?? fallback;
}
