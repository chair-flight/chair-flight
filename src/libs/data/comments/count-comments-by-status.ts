import { count } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const countCommentsByStatus = async (): Promise<
  (Pick<typeof questionComments.$inferSelect, "status"> & {
    comments: number;
  })[]
> => {
  return getSupabaseDb()
    .select({ status: questionComments.status, comments: count() })
    .from(questionComments)
    .groupBy(questionComments.status);
};
