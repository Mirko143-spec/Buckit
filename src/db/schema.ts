import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  AnyPgColumn,
  pgEnum,
  boolean,
  uniqueIndex,
  primaryKey,
  index,
  jsonb
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import {sql} from "drizzle-orm";

export const genderEnum = pgEnum("gender_options", ["all", "male", "female", "non_binary"]);
export const statusEnum = pgEnum("status", ["active", "matched", "expired"]);


// --- TABELLER ---

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  emailConsent: boolean("email_consent").default(false).notNull(),
  emailConfirmed: boolean("email_confirmed").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  emailConfirmToken: text("email_confirm_token"),
  resetPasswordToken: text("reset_password_token"),
  resetPasswordExpires: timestamp("reset_password_expires"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const globalBucketItems = pgTable("global_bucket_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull().unique(),
  slug: text("slug").notNull(),
  category: text("category"),
  subcategory: text("subcategory"),
  icon: text("icon"),
  parentId: uuid("parent_id").references(
    (): AnyPgColumn => globalBucketItems.id,
  ),
  level: integer("level").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
},
(_table) => [
  sql`CREATE INDEX IF NOT EXISTS global_bucket_items_title_trgm_idx 
      ON global_bucket_items USING gin (title gin_trgm_ops)`,
]
);

export const userBucketItems = pgTable("user_bucket_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  itemId: uuid("item_id")
    .references(() => globalBucketItems.id)
    .notNull(),
  parentItemId: uuid("parent_item_id"),
  description: text("description"),
  minPeople: integer("min_people").default(3),
  maxPeople: integer("max_people"),
  gender: genderEnum("gender").default("all"),
  location: text("location").notNull().default("Stockholm"),
  minAge: integer("min_age").default(18),
  maxAge: integer("max_age"),
  
  when: timestamp("when", { withTimezone: true, mode: "date" }).notNull(),
  status: statusEnum("status").default("active"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date"}).defaultNow().notNull(),
}); /*(table) => ({
  userItemUnique: uniqueIndex("user_bucket_items_user_item_unique")
    .on(table.userId, table.itemId),
}));*/

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  nickname: text("nickname"),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  location: text("location").notNull(),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatrooms = pgTable("chatrooms", {
  id: uuid("id")
    .primaryKey()
    .defaultRandom(),
  bucketId: uuid("bucket_id")
    .references(() => userBucketItems.id, { onDelete: "cascade"}),
  members: integer("members").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  isActive: boolean().notNull()
})

export const chatroomMembers = pgTable("chatroom_members", {
  roomId: uuid("room_id")
  .notNull()
  .references(() => chatrooms.id, { onDelete: "cascade"}),
  userId: uuid("user_id")
  .notNull()
  .references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow()
}, (table) => ({
  chatroomMembersPk: primaryKey({ columns: [table.roomId, table.userId] }),
}))

export const chatroomMessages = pgTable("chatroom_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id")
  .references(() => chatrooms.id, { onDelete: "cascade" }),
  senderId: uuid("sender_id")
  .references(() => users.id),
  message: text("message").notNull(),
  messageType: text("message_type").default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull()
}, (table) => ({  
   roomMsgIdx: index("chatroom_messages_room_idx").on(table.roomId)
}))

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  href: text("href"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const icons = pgTable("icons", {
  iconType: text("icon_type").primaryKey(),
  iconUrl: text("icon_url"),
  iconDescription: text("icon_description"),
});

export const userIcons = pgTable("user_icons", {
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  iconType: text("icon_type")
    .references(() => icons.iconType, { onDelete: "cascade" })
    .notNull(),
}, (table) => ({
  // Fixad PK syntax
  userIconPk: primaryKey({ columns: [table.userId, table.iconType] }),
}));

export const userRelevanceScores = pgTable("user_relevance_scores", {
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  tagSlug: text("tag_slug").notNull(),
  score: integer("score").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userRelevancePk: primaryKey({ columns: [table.userId, table.tagSlug] }),
}));

export const activityLogs = pgTable("activity_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  adminId: uuid("admin_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: uuid("target_id"),
  details: jsonb("details"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// src/db/schema.ts
export const bookmarks = pgTable("bookmarks", {
  id: uuid("id").primaryKey().defaultRandom(),
  
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
    
  
  userBucketItemId: uuid("user_bucket_item_id")
    .notNull()
    .references(() => userBucketItems.id, { onDelete: "cascade" }),
    
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  
  userItemUnique: uniqueIndex("bookmarks_user_item_unique")
    .on(table.userId, table.userBucketItemId),
}));


// --- RELATIONER ---

export const globalBucketItemsRelations = relations(
  globalBucketItems,
  ({ one, many }) => ({
    parent: one(globalBucketItems, {
      fields: [globalBucketItems.parentId],
      references: [globalBucketItems.id],
      relationName: "parentChild",
    }),
    children: many(globalBucketItems, {
      relationName: "parentChild",
    }),
  }),
);
export const userBucketItemsRelations = relations(userBucketItems, ({ one, many }) => ({
  
  user: one(users, {
    fields: [userBucketItems.userId],
    references: [users.id],
  }),
  
  itemId: one(globalBucketItems, {
    fields: [userBucketItems.itemId], 
    references: [globalBucketItems.id],
  }),
  
  children: many(userBucketItems, { relationName: "participants" }),
  parent: one(userBucketItems, {
    fields: [userBucketItems.parentItemId],
    references: [userBucketItems.id],
    relationName: "participants",
  }),

  bookmarks: many(bookmarks, { relationName: "itemBookmarks"}),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
  bucketItem: one(userBucketItems, {
    fields: [bookmarks.userBucketItemId],
    references: [userBucketItems.id],
    relationName: "itemBookmarks",
  }),
}));

export const bookmarksRealations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
  bucketItem: one(userBucketItems, {
    fields: [bookmarks.userBucketItemId],
    references: [userBucketItems.id],
  })
}));


// User relationer

export const usersRelations = relations(users, ({ many, one }) => ({
  bucketItems: many(userBucketItems),
  profile: one(userProfiles),
 
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

// notification relationer
export const notificationRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const iconsRelations = relations(icons, ({ many }) => ({
  userIcons: many(userIcons),
}));

export const userIconsRelations = relations(userIcons, ({ one }) => ({
  user: one(users, {
    fields: [userIcons.userId],
    references: [users.id],
  }),
  icon: one(icons, {
    fields: [userIcons.iconType],
    references: [icons.iconType],
  }),
}));

export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
  admin: one(users, {
    fields: [activityLogs.adminId],
    references: [users.id],
  }),
}));