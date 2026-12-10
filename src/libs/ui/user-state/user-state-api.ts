import { observeChanges } from "../user-state-core/observe-changes";
import { userSession, userState } from "./user-state";
import { selectUserTest, testSchema } from "./user-state-tests";
import type { UserTest } from "./user-state-tests";

const MAX_TESTS = 10;

export const createUserStateApi = (
  tests: UserTest[],
  session: ReturnType<typeof userSession.get>,
) => ({
  addTest: (test: UserTest) =>
    userState.set({
      ...userState.get(),
      tests: [...userState.get().tests, test].slice(-MAX_TESTS),
    }),
  selectTest: (testId: string) => {
    const rawTest = tests.find((t) => t.id === testId);
    if (!rawTest) throw new Error(`Test ${testId} not found`);
    const test = selectUserTest(rawTest);
    test.currentTab = session.currentTab;
    test.focusedOptionIndex = session.focusedOptionIndex;
    for (const question of test.questions) {
      question.isExplanationRevealed = session.revealedQuestionIds.includes(
        question.questionId,
      );
    }

    return observeChanges(test, () => {
      userState.set({
        ...userState.get(),
        tests: userState
          .get()
          .tests.map((t) => (t.id === testId ? testSchema.parse(test) : t)),
      });
      userSession.set({
        currentTab: test.currentTab,
        focusedOptionIndex: test.focusedOptionIndex,
        revealedQuestionIds: test.questions
          .filter((q) => q.isExplanationRevealed)
          .map((q) => q.questionId),
      });
    });
  },
});
