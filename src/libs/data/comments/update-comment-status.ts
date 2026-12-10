import { and, eq } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import type { RejectionReason } from "../../schemas/rejection-reason";

export const updateCommentStatus = async (
  commentId: string,
  status: (typeof questionComments.$inferSelect)["status"],
  rejectionReason: RejectionReason | null,
): Promise<Pick<typeof questionComments.$inferSelect, "id" | "status">> => {
  const previousStatuses = {
    pending: "rejected",
    approved: "pending",
    rejected: "pending",
    completed: "approved",
  } as const;
  const previous = previousStatuses[status];
  const reviewedAt = status === "pending" ? null : new Date();
  const [updated] = await getSupabaseDb()
    .update(questionComments)
    .set({ status, rejectionReason, reviewedAt })
    .where(
      and(
        eq(questionComments.id, commentId),
        eq(questionComments.status, previous),
      ),
    )
    .returning({ id: questionComments.id, status: questionComments.status });
  if (!updated) throw new Error("Comment not found.");
  return updated;
};
