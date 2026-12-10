import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { questionCommentReactions, questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import { deleteEmptyThreads } from "../comments/delete-empty-threads";

// Comments with replies keep their place in the thread as "[deleted]".
export const deleteUserComments = async (where: {
  authorId: string;
  commentId?: string;
}): Promise<void> => {
  const isTarget = and(
    eq(questionComments.authorId, where.authorId),
    where.commentId ? eq(questionComments.id, where.commentId) : undefined,
  );
  const hasReplies = inArray(
    questionComments.id,
    getSupabaseDb()
      .selectDistinct({ id: questionComments.parentId })
      .from(questionComments)
      .where(isNotNull(questionComments.parentId)),
  );
  await getSupabaseDb().transaction(async (transaction) => {
    await transaction
      .delete(questionCommentReactions)
      .where(
        inArray(
          questionCommentReactions.commentId,
          transaction
            .select({ id: questionComments.id })
            .from(questionComments)
            .where(and(isTarget, hasReplies)),
        ),
      );
    await transaction
      .update(questionComments)
      .set({ body: "", authorId: null })
      .where(and(isTarget, hasReplies));
    await transaction.delete(questionComments).where(isTarget);
  });
  await deleteEmptyThreads();
};
