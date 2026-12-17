import { and, eq } from "drizzle-orm";
import { tests } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import { testSchema } from "../../schemas/tests/test";
import type { Test } from "../../schemas/tests/test";

export const getUserTest = async (
  userId: string,
  testId: string,
): Promise<Test | null> => {
  const [row] = await getSupabaseDb()
    .select()
    .from(tests)
    .where(and(eq(tests.userId, userId), eq(tests.id, testId)));
  if (!row) return null;
  return testSchema.parse({
    id: row.id,
    title: row.title,
    mode: row.mode,
    questionBank: row.questionBank,
    status: row.status,
    createdAtEpochMs: row.createdAt.getTime(),
    startedAtEpochMs: row.startedAt?.getTime() ?? null,
    finishedAtEpochMs: row.finishedAt?.getTime() ?? null,
    timeSpentInMs: row.timeSpentInMs,
    timeLimitInMs: row.timeLimitInMs,
    passingGrade: row.passingGrade,
    currentQuestionIndex: row.currentQuestionIndex,
    questions: row.questions,
  });
};
