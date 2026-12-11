import { eq, sql } from "drizzle-orm";
import { profiles } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const deleteAccount = async (userId: string): Promise<void> => {
  await getSupabaseDb().transaction(async (transaction) => {
    await transaction.delete(profiles).where(eq(profiles.id, userId));
    await transaction.execute(sql`delete from auth.users where id = ${userId}`);
  });
};
