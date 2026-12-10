import { and, asc, eq, inArray, or, sql } from "drizzle-orm";
import {
  profiles,
  questionCommentReactions,
  questionComments,
} from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import type { CommentReaction } from "../../schemas/comment-reaction";

export const getQuestionComments = async (
  questionBank: string,
  questionId: string,
  viewer: { id: string; role: "user" | "admin" } | null,
): Promise<
  (Pick<
    typeof questionComments.$inferSelect,
    "id" | "parentId" | "body" | "status" | "createdAt" | "authorId"
  > & {
    username: string | null;
    role: "user" | "admin" | null;
    avatarUrl: string | null;
    reactions: Partial<Record<CommentReaction, number>>;
    reaction: CommentReaction | null;
  })[]
> => {
  const isApproved = inArray(questionComments.status, [
    "approved",
    "completed",
  ]);
  const isPending = eq(questionComments.status, "pending");
  const isOwnPending = and(
    isPending,
    eq(questionComments.authorId, viewer?.id ?? ""),
  );
  const isVisible = (() => {
    if (!viewer) return isApproved;
    if (viewer.role === "admin") return or(isApproved, isPending);
    return or(isApproved, isOwnPending);
  })();
  const reactions = sql<Partial<Record<CommentReaction, number>>>`(
    select coalesce(json_object_agg(reaction, total), '{}') from (
      select ${questionCommentReactions.reaction} as reaction,
        count(*)::int as total
      from ${questionCommentReactions}
      where ${questionCommentReactions.commentId} = ${questionComments.id}
      group by 1
    ) as counts
  )`;
  const reaction = sql<CommentReaction | null>`(
    select ${questionCommentReactions.reaction}
    from ${questionCommentReactions}
    where ${questionCommentReactions.commentId} = ${questionComments.id}
    and ${questionCommentReactions.userId} = ${viewer?.id ?? null}
  )`;
  const rows = await getSupabaseDb()
    .select({
      id: questionComments.id,
      parentId: questionComments.parentId,
      body: questionComments.body,
      status: questionComments.status,
      createdAt: questionComments.createdAt,
      authorId: questionComments.authorId,
      username: profiles.username,
      role: profiles.role,
      avatarUrl: profiles.avatarUrl,
      reactions,
      reaction,
    })
    .from(questionComments)
    .leftJoin(profiles, eq(profiles.id, questionComments.authorId))
    .where(
      and(
        eq(questionComments.questionBank, questionBank),
        eq(questionComments.questionId, questionId),
        isVisible,
      ),
    )
    .orderBy(asc(questionComments.createdAt));
  const topLevelIds = new Set(
    rows.filter((row) => !row.parentId).map((row) => row.id),
  );
  const repliedIds = new Set(rows.map((row) => row.parentId));
  return rows.filter((row) => {
    if (row.parentId) return topLevelIds.has(row.parentId);
    // Deleted comments only stay to hold replies the viewer can see.
    return !!row.body || repliedIds.has(row.id);
  });
};
