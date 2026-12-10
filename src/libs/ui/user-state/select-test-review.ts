import type { createUserStateApi } from "./user-state-api";

const PASS_SCORE = 75;

export const selectTestReview = (
  state: ReturnType<typeof createUserStateApi>,
  testId: string,
) => {
  const test = state.selectTest(testId);

  return {
    id: test.id,
    title: test.title,
    questions: test.questions,
    finishedAtEpochMs: test.finishedAtEpochMs,
    timeSpentInMs: test.timeSpentInMs,
    get correctCount(): number {
      return test.questions.filter(
        (q) => q.selectedOptionId === q.correctOptionId,
      ).length;
    },
    get score(): number {
      return Math.round((this.correctCount / test.questions.length) * 100);
    },
    get isPassed(): boolean {
      return this.score >= PASS_SCORE;
    },
  };
};
