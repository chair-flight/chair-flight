import * as dz from "drizzle-orm/pg-core";
import { schema } from "./base.ts";
import { profiles } from "./profiles.ts";
import { questionComments } from "./question-comments.ts";
import type { CommentReaction } from "../../libs/schemas/comment-reaction.ts";

export const questionCommentReactions = schema
  .table(
    "question_comment_reactions",
    {
      commentId: dz
        .uuid("comment_id")
        .notNull()
        .references(() => questionComments.id, { onDelete: "cascade" }),
      userId: dz
        .uuid("user_id")
        .notNull()
        .references(() => profiles.id, { onDelete: "cascade" }),
      reaction: dz.text("reaction").notNull().$type<CommentReaction>(),
      createdAt: dz
        .timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    },
    (table) => [
      dz.primaryKey({ columns: [table.commentId, table.userId] }),
      dz.index("question_comment_reactions_user_idx").on(table.userId),
    ],
  )
  .enableRLS();
