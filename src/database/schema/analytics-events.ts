import * as dz from "drizzle-orm/pg-core";
import { schema } from "./base.ts";

export const analyticsEvents = schema.table(
  "analytics_events",
  {
    id: dz.bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    name: dz.text().notNull(),
    payload: dz.jsonb().notNull(),
    createdAt: dz
      .timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [dz.index("analytics_events_created_at_idx").on(table.createdAt)],
);
