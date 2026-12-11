import { sql } from "drizzle-orm";
import { getSupabaseDb } from "../../providers/supabase-db";

export const hasAuthUser = async (userId: string): Promise<boolean> => {
  const rows = await getSupabaseDb().execute(
    sql`select 1 from auth.users where id = ${userId}`,
  );
  return rows.length > 0;
};
