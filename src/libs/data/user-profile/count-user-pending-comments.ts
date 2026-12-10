import { and, count, eq } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const countUserPendingComments = async (
  authorId: string,
): Promise<number> => {
  const [result] = await getSupabaseDb()
    .select({ total: count() })
    .from(questionComments)
    .where(
      and(
        eq(questionComments.authorId, authorId),
        eq(questionComments.status, "pending"),
      ),
    );
  return result?.total ?? 0;
};
