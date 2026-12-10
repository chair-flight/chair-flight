import { eq } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const getComment = async (
  commentId: string,
): Promise<typeof questionComments.$inferSelect | null> => {
  const [comment] = await getSupabaseDb()
    .select()
    .from(questionComments)
    .where(eq(questionComments.id, commentId));
  return comment ?? null;
};
