import { and, eq } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const insertQuestionComment = async (comment: {
  questionBank: string;
  questionId: string;
  parentId: string | null;
  authorId: string;
  body: string;
  status: (typeof questionComments.$inferSelect)["status"];
  completesId: string | null;
}): Promise<{ id: string }> => {
  const { completesId, ...values } = comment;
  const reviewedAt = values.status === "pending" ? null : new Date();
  return getSupabaseDb().transaction(async (transaction) => {
    const [inserted] = await transaction
      .insert(questionComments)
      .values({ ...values, reviewedAt })
      .returning({ id: questionComments.id });
    if (!inserted) throw new Error("Could not save the comment.");
    if (completesId) {
      await transaction
        .update(questionComments)
        .set({ status: "completed" })
        .where(
          and(
            eq(questionComments.id, completesId),
            eq(questionComments.status, "approved"),
          ),
        );
    }
    return inserted;
  });
};
