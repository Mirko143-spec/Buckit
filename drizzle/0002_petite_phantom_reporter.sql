ALTER TABLE "user_icons" ADD CONSTRAINT "user_icons_user_id_icon_type_pk" PRIMARY KEY("user_id","icon_type");--> statement-breakpoint
ALTER TABLE "user_relevance_scores" ADD CONSTRAINT "user_relevance_scores_user_id_tag_slug_pk" PRIMARY KEY("user_id","tag_slug");--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "onboarding_completed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "user_bucket_items_user_item_unique" ON "user_bucket_items" USING btree ("user_id","item_id");