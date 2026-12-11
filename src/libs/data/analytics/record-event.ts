import { analyticsEvents } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import { analyticsEventSchema } from "../../schemas/analytics/analytics-event";
import type { AnalyticsEvent } from "../../schemas/analytics/analytics-event";

export const recordEvent = async <Name extends AnalyticsEvent["name"]>(
  name: Name,
  payload: Extract<AnalyticsEvent, { name: Name }>["payload"],
): Promise<void> => {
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
};
