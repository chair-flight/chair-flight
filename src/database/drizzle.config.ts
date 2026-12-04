import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/index.ts",
  schemaFilter: ["chair_flight"],
  out: "./src/database/migrations",
  dbCredentials: { url: process.env.POSTGRES_URL_NON_POOLING ?? "" },
  migrations: {
    schema: "chair_flight",
    table: "__drizzle_migrations",
  },
});
