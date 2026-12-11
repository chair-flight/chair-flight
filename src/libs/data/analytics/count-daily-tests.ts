import { gte, sql } from "drizzle-orm";
import { analyticsEvents } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const countDailyTests = async (
  since: Date,
): Promise<{ day: string; name: string; tests: number }[]> => {
  const day = sql<string>`to_char(${analyticsEvents.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`;
  const testId = sql`${analyticsEvents.payload} ->> 'testId'`;
  return getSupabaseDb()
    .select({
      day,
      name: analyticsEvents.name,
      tests: sql<number>`count(distinct ${testId})::int`,
    })
    .from(analyticsEvents)
    .where(gte(analyticsEvents.createdAt, since))
    .groupBy(day, analyticsEvents.name);
};
