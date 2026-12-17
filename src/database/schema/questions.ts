import { sql } from "drizzle-orm";
import * as dz from "drizzle-orm/pg-core";
import { schema } from "./base.ts";

export const questions = schema
  .table("questions", {
    id: dz.text().primaryKey(),
    bank: dz.text().notNull(),
    deleted: dz.boolean().notNull().default(false),
  })
  .enableRLS();

export const questionVariants = schema
  .table(
    "question_variants",
    {
      questionId: dz
        .text("question_id")
        .notNull()
        .references(() => questions.id),
      variantId: dz.integer("variant_id").notNull(),
      deleted: dz.boolean().notNull().default(false),
    },
    (t) => [
      dz.primaryKey({ columns: [t.questionId, t.variantId] }),
      dz.check("positive_variant_id", sql`${t.variantId} > 0`),
    ],
  )
  .enableRLS();

export const questionVariantRevisions = schema
  .table(
    "question_variant_revisions",
    {
      questionId: dz.text("question_id").notNull(),
      variantId: dz.integer("variant_id").notNull(),
      revision: dz.integer().notNull(),
      content: dz.jsonb().notNull(),
    },
    (t) => [
      dz.primaryKey({ columns: [t.questionId, t.variantId, t.revision] }),
      dz.foreignKey({
        name: "revision_variant_fk",
        columns: [t.questionId, t.variantId],
        foreignColumns: [
          questionVariants.questionId,
          questionVariants.variantId,
        ],
      }),
      dz.check("positive_revision", sql`${t.revision} > 0`),
    ],
  )
  .enableRLS();

export const externalQuestions = schema
  .table(
    "external_questions",
    {
      provider: dz.text().notNull(),
      externalId: dz.text("external_id").notNull(),
      questionId: dz.text("question_id"),
      variantId: dz.integer("variant_id"),
    },
    (t) => [
      dz.primaryKey({ columns: [t.provider, t.externalId] }),
      dz.foreignKey({
        name: "external_variant_fk",
        columns: [t.questionId, t.variantId],
        foreignColumns: [
          questionVariants.questionId,
          questionVariants.variantId,
        ],
      }),
      dz.check(
        "complete_external_mapping",
        sql`(${t.questionId} is null) = (${t.variantId} is null)`,
      ),
      dz.index("external_questions_variant_idx").on(t.questionId, t.variantId),
    ],
  )
  .enableRLS();
