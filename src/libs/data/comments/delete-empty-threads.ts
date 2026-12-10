import { and, eq, isNotNull, notInArray } from "drizzle-orm";
import { questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

// A "[deleted]" comment is only kept while it has replies.
export const deleteEmptyThreads = async (): Promise<void> => {
  const repliedIds = getSupabaseDb()
    .selectDistinct({ id: questionComments.parentId })
    .from(questionComments)
    .where(isNotNull(questionComments.parentId));
  await getSupabaseDb()
    .delete(questionComments)
    .where(
      and(
        eq(questionComments.body, ""),
        notInArray(questionComments.id, repliedIds),
      ),
    );
};
