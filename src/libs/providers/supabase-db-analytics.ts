import { gte, sql } from "drizzle-orm";
import { analyticsEvents } from "../../database";
import { analyticsEventSchema } from "../schemas/analytics/analytics-event";
import { getSupabaseDb } from "./supabase-db";
import type { AnalyticsEvent } from "../schemas/analytics/analytics-event";

class SupabaseDbAnalytics {
  public async recordEvent<Name extends AnalyticsEvent["name"]>(
    name: Name,
    payload: Extract<AnalyticsEvent, { name: Name }>["payload"],
  ) {
    const parsed = analyticsEventSchema.safeParse({ name, payload });
    const event: AnalyticsEvent = parsed.success
      ? parsed.data
      : {
          name: "error",
          payload: {
            message: JSON.stringify(parsed.error.issues).slice(0, 2000),
            event: { name, payload },
          },
        };
    await getSupabaseDb().insert(analyticsEvents).values(event);
  }

  public async countDailyTests(since: Date) {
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
  }
}

let instance: SupabaseDbAnalytics | null = null;

export const getSupabaseAnalytics = () => {
  instance ??= new SupabaseDbAnalytics();
  return instance;
};
