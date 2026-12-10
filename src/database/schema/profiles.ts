import { sql } from "drizzle-orm";
import * as dz from "drizzle-orm/pg-core";
import { schema } from "./base.ts";

export const profiles = schema
  .table(
    "profiles",
    {
      id: dz.uuid().primaryKey(),
      username: dz.text().notNull(),
      role: dz.text().$type<"user" | "admin">().notNull().default("user"),
      avatarUrl: dz.text("avatar_url"),
      createdAt: dz
        .timestamp("created_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    },
    (table) => [
      dz.uniqueIndex("profiles_username_idx").on(sql`lower(${table.username})`),
    ],
  )
  .enableRLS();
