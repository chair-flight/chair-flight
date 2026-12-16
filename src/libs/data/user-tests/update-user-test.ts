import { and, eq, ne, sql } from "drizzle-orm";
import { tests } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import type { Test } from "../../schemas/tests/test";

export const updateUserTest = async (
  userId: string,
  test: Test,
): Promise<void> => {
  await getSupabaseDb()
    .update(tests)
    .set({
      status: test.status,
      timeSpentInMs: test.timeSpentInMs,
      currentQuestionIndex: test.currentQuestionIndex,
      questions: test.questions,
      startedAt:
        test.startedAtEpochMs === null ? null : new Date(test.startedAtEpochMs),
      finishedAt:
        test.finishedAtEpochMs === null
          ? null
          : new Date(test.finishedAtEpochMs),
      updatedAt: sql`now()`,
    })
    .where(
      and(
        eq(tests.userId, userId),
        eq(tests.id, test.id),
        ne(tests.status, "finished"),
      ),
    );
};
