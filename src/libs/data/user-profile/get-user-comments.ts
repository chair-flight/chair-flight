import { desc, eq } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const getUserComments = async (
  authorId: string,
): Promise<(typeof questionComments.$inferSelect)[]> => {
  return getSupabaseDb()
    .select()
    .from(questionComments)
    .where(eq(questionComments.authorId, authorId))
    .orderBy(desc(questionComments.createdAt))
    .limit(200);
};
