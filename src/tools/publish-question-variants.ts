import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { readEnv } from "../libs/base/environment.ts";
import { syncQuestionVariants } from "../libs/data/questions/sync-question-variants.ts";
import type { compileQuestionBank } from "./compile-question-bank.ts";

export const publishQuestionVariants = async (
  entries: Awaited<ReturnType<typeof compileQuestionBank>>,
) => {
  if (!entries.length) return;
  const url = new URL(
    process.env.POSTGRES_URL_NON_POOLING || readEnv("POSTGRES_URL"),
  );
  url.searchParams.delete("supa");
  const client = postgres(url.href, { max: 1, prepare: false });
  try {
    await syncQuestionVariants(drizzle(client), entries);
  } finally {
    await client.end();
  }
};
