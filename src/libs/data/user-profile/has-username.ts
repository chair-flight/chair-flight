import { sql } from "drizzle-orm";
import { profiles } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const hasUsername = async (username: string): Promise<boolean> => {
  const rows = await getSupabaseDb()
    .select({ id: profiles.id })
    .from(profiles)
    .where(sql`lower(${profiles.username}) = lower(${username})`)
    .limit(1);
  return rows.length > 0;
};
