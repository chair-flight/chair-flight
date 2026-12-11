import { createServerFn } from "@tanstack/react-start";
import { recordEvent } from "../../../libs/data/analytics/record-event";
import type { AnalyticsEvent } from "../../../libs/schemas/analytics/analytics-event";

const recordAnalyticsEventServerFn = createServerFn({ method: "POST" })
  .validator((data: AnalyticsEvent) => data)
  .handler(async ({ data }) => {
    try {
      await recordEvent(data.name, data.payload);
    } catch (error) {
      console.error("Failed to record analytics event", error);
    }
  });

export const recordAnalyticsEvent = async (event: AnalyticsEvent) => {
  try {
    await recordAnalyticsEventServerFn({ data: event });
  } catch (error) {
    console.error("Failed to record analytics event", error, event);
  }
};
