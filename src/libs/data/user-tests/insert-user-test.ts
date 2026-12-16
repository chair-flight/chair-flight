import { tests } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";
import type { Test } from "../../schemas/tests/test";

export const insertUserTest = async (
  userId: string,
  test: Test,
): Promise<void> => {
  await getSupabaseDb()
    .insert(tests)
    .values({
      id: test.id,
      userId,
      questionBank: test.questionBank,
      title: test.title,
      mode: test.mode,
      status: test.status,
      timeSpentInMs: test.timeSpentInMs,
      timeLimitInMs: test.timeLimitInMs,
      passingGrade: test.passingGrade,
      currentQuestionIndex: test.currentQuestionIndex,
      questions: test.questions,
      createdAt: new Date(test.createdAtEpochMs),
      startedAt:
        test.startedAtEpochMs === null ? null : new Date(test.startedAtEpochMs),
      finishedAt:
        test.finishedAtEpochMs === null
          ? null
          : new Date(test.finishedAtEpochMs),
    });
};
