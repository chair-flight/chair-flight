CREATE TABLE "chair_flight"."profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"role" text DEFAULT 'user' NOT NULL,
	"avatar_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "chair_flight"."question_comment_reactions" (
	"comment_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"reaction" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_comment_reactions_comment_id_user_id_pk" PRIMARY KEY("comment_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."question_comment_reactions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "chair_flight"."question_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_bank" text NOT NULL,
	"question_id" text NOT NULL,
	"parent_id" uuid,
	"author_id" uuid,
	"body" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."question_comments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "chair_flight"."question_comment_reactions" ADD CONSTRAINT "question_comment_reactions_comment_id_question_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "chair_flight"."question_comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chair_flight"."question_comment_reactions" ADD CONSTRAINT "question_comment_reactions_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "chair_flight"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chair_flight"."question_comments" ADD CONSTRAINT "question_comments_parent_id_question_comments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "chair_flight"."question_comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chair_flight"."question_comments" ADD CONSTRAINT "question_comments_author_id_profiles_id_fk" FOREIGN KEY ("author_id") REFERENCES "chair_flight"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_username_idx" ON "chair_flight"."profiles" USING btree (lower("username"));--> statement-breakpoint
CREATE INDEX "question_comment_reactions_user_idx" ON "chair_flight"."question_comment_reactions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "question_comments_question_idx" ON "chair_flight"."question_comments" USING btree ("question_bank","question_id");--> statement-breakpoint
CREATE INDEX "question_comments_status_idx" ON "chair_flight"."question_comments" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "question_comments_author_idx" ON "chair_flight"."question_comments" USING btree ("author_id");