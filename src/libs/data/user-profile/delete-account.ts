import { and, eq, notInArray, sql } from "drizzle-orm";
import { profiles, questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import { deleteEmptyThreads } from "../comments/delete-empty-threads";
import { deleteUserComments } from "./delete-user-comments";

export const deleteAccount = async (
  userId: string,
  comments: "anonymize" | "delete",
): Promise<void> => {
  if (comments === "delete") await deleteUserComments({ authorId: userId });
  await getSupabaseDb().transaction(async (transaction) => {
    await transaction
      .delete(questionComments)
      .where(
        and(
          eq(questionComments.authorId, userId),
          notInArray(questionComments.status, ["approved", "completed"]),
        ),
      );
    await transaction.delete(profiles).where(eq(profiles.id, userId));
    await transaction.execute(sql`delete from auth.users where id = ${userId}`);
  });
  await deleteEmptyThreads();
};
