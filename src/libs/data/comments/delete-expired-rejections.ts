import { and, eq, lt } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import { deleteEmptyThreads } from "./delete-empty-threads";

export const deleteExpiredRejections = async (): Promise<number> => {
  const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const deleted = await getSupabaseDb()
    .delete(questionComments)
    .where(
      and(
        eq(questionComments.status, "rejected"),
        lt(questionComments.reviewedAt, cutoff),
      ),
    )
    .returning({ id: questionComments.id });
  await deleteEmptyThreads();
  return deleted.length;
};
