CREATE TABLE "chair_flight"."external_questions" (
	"provider" text NOT NULL,
	"external_id" text NOT NULL,
	"question_id" text,
	"variant_id" integer,
	CONSTRAINT "external_questions_provider_external_id_pk" PRIMARY KEY("provider","external_id"),
	CONSTRAINT "complete_external_mapping" CHECK (("chair_flight"."external_questions"."question_id" is null) = ("chair_flight"."external_questions"."variant_id" is null))
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."external_questions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "chair_flight"."question_variant_revisions" (
	"question_id" text NOT NULL,
	"variant_id" integer NOT NULL,
	"revision" integer NOT NULL,
	"content" jsonb NOT NULL,
	CONSTRAINT "question_variant_revisions_question_id_variant_id_revision_pk" PRIMARY KEY("question_id","variant_id","revision"),
	CONSTRAINT "positive_revision" CHECK ("chair_flight"."question_variant_revisions"."revision" > 0)
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."question_variant_revisions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "chair_flight"."question_variants" (
	"question_id" text NOT NULL,
	"variant_id" integer NOT NULL,
	"deleted" boolean DEFAULT false NOT NULL,
	CONSTRAINT "question_variants_question_id_variant_id_pk" PRIMARY KEY("question_id","variant_id"),
	CONSTRAINT "positive_variant_id" CHECK ("chair_flight"."question_variants"."variant_id" > 0)
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."question_variants" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "chair_flight"."questions" (
	"id" text PRIMARY KEY NOT NULL,
	"bank" text NOT NULL,
	"deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chair_flight"."questions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "chair_flight"."external_questions" ADD CONSTRAINT "external_variant_fk" FOREIGN KEY ("question_id","variant_id") REFERENCES "chair_flight"."question_variants"("question_id","variant_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chair_flight"."question_variant_revisions" ADD CONSTRAINT "revision_variant_fk" FOREIGN KEY ("question_id","variant_id") REFERENCES "chair_flight"."question_variants"("question_id","variant_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chair_flight"."question_variants" ADD CONSTRAINT "question_variants_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "chair_flight"."questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "external_questions_variant_idx" ON "chair_flight"."external_questions" USING btree ("question_id","variant_id");