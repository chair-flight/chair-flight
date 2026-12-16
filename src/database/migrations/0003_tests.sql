CREATE TABLE "chair_flight"."tests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"question_bank" text NOT NULL,
	"title" text NOT NULL,
	"mode" text NOT NULL,
	"status" text NOT NULL,
	"time_spent_in_ms" integer NOT NULL,
	"time_limit_in_ms" integer,
	"passing_grade" integer NOT NULL,
	"current_question_index" integer NOT NULL,
	"questions" jsonb NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."tests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "chair_flight"."tests" ADD CONSTRAINT "tests_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "chair_flight"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tests_user_id_question_bank_created_at_idx" ON "chair_flight"."tests" USING btree ("user_id","question_bank","created_at");