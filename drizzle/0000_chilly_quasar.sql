CREATE TYPE "public"."gender_options" AS ENUM('all', 'male', 'female', 'non_binary');--> statement-breakpoint
CREATE TABLE "global_bucket_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"category" text,
	"subcategory" text,
	"icon" text,
	"parent_id" uuid,
	"level" integer NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "global_bucket_items_title_unique" UNIQUE("title")
);
--> statement-breakpoint
CREATE TABLE "icons" (
	"icon_type" text PRIMARY KEY NOT NULL,
	"icon_url" text,
	"icon_description" text
);
--> statement-breakpoint
CREATE TABLE "user_bucket_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"description" text,
	"min_people" integer DEFAULT 3,
	"max_people" integer,
	"gender" "gender_options" DEFAULT 'all',
	"min_age" integer DEFAULT 18,
	"max_age" integer,
	"timeframe" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user_icons" (
	"user_id" uuid,
	"icon_type" text
);
--> statement-breakpoint
CREATE TABLE "user_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"nickname" text,
	"age" integer NOT NULL,
	"gender" text NOT NULL,
	"location" text NOT NULL,
	"avatar_url" text,
	"bio" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "global_bucket_items" ADD CONSTRAINT "global_bucket_items_parent_id_global_bucket_items_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."global_bucket_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_bucket_items" ADD CONSTRAINT "user_bucket_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_bucket_items" ADD CONSTRAINT "user_bucket_items_item_id_global_bucket_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."global_bucket_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_icons" ADD CONSTRAINT "user_icons_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_icons" ADD CONSTRAINT "user_icons_icon_type_icons_icon_type_fk" FOREIGN KEY ("icon_type") REFERENCES "public"."icons"("icon_type") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;