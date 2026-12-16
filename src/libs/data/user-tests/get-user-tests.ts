import { and, asc, eq } from "drizzle-orm";
import { z } from "zod/mini";
import { tests } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import { testSchema } from "../../schemas/tests/test";
import type { QuestionBankName } from "../../schemas/question-bank-raw/question-bank-name";
import type { Test } from "../../schemas/tests/test";

export const getUserTests = async (
  userId: string,
  questionBank: QuestionBankName,
): Promise<Test[]> => {
  const rows = await getSupabaseDb()
    .select()
    .from(tests)
    .where(and(eq(tests.userId, userId), eq(tests.questionBank, questionBank)))
    .orderBy(asc(tests.createdAt));
  return z.array(testSchema).parse(
    rows.map((row) => ({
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
    })),
  );
};
