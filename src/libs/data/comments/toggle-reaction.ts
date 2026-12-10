import { and, eq } from "drizzle-orm";
import { questionCommentReactions } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import type { CommentReaction } from "../../schemas/comment-reaction";

// One reaction per user: the same one again removes it, another replaces it.
export const toggleReaction = async (
  commentId: string,
  userId: string,
  reaction: CommentReaction,
): Promise<{ reaction: CommentReaction | null }> => {
  const db = getSupabaseDb();
  const removed = await db
    .delete(questionCommentReactions)
    .where(
      and(
        eq(questionCommentReactions.commentId, commentId),
        eq(questionCommentReactions.userId, userId),
        eq(questionCommentReactions.reaction, reaction),
      ),
    )
    .returning({ commentId: questionCommentReactions.commentId });
  if (removed.length > 0) return { reaction: null };
  await db
    .insert(questionCommentReactions)
    .values({ commentId, userId, reaction })
    .onConflictDoUpdate({
      target: [
        questionCommentReactions.commentId,
        questionCommentReactions.userId,
      ],
      set: { reaction },
    });
  return { reaction };
};
