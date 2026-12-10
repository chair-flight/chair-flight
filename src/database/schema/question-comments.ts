import * as dz from "drizzle-orm/pg-core";
import { schema } from "./base.ts";
import { profiles } from "./profiles.ts";
import type { RejectionReason } from "../../libs/schemas/rejection-reason.ts";

export const questionComments = schema
  .table(
    "question_comments",
    {
      id: dz.uuid().primaryKey().defaultRandom(),
      questionBank: dz.text("question_bank").notNull(),
      questionId: dz.text("question_id").notNull(),
      parentId: dz
        .uuid("parent_id")
        .references((): dz.AnyPgColumn => questionComments.id, {
          onDelete: "cascade",
        }),
      authorId: dz
        .uuid("author_id")
        .references(() => profiles.id, { onDelete: "set null" }),
      body: dz.text().notNull(),
      status: dz
        .text()
        .$type<"pending" | "approved" | "rejected" | "completed">()
        .notNull()
        .default("pending"),
      rejectionReason: dz.text("rejection_reason").$type<RejectionReason>(),
      createdAt: dz
        .timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
      reviewedAt: dz.timestamp("reviewed_at", { withTimezone: true }),
    },
    (table) => [
      dz
        .index("question_comments_question_idx")
        .on(table.questionBank, table.questionId),
      dz
        .index("question_comments_status_idx")
        .on(table.status, table.createdAt),
      dz.index("question_comments_author_idx").on(table.authorId),
    ],
  )
  .enableRLS();
