import type { createUserStateApi } from "./user-state-api";
import type { UserTestTab } from "./user-state-tests";

const GRID_ROW_SIZE = 10;

const QUESTION_OFFSETS = {
  previous: -1,
  next: 1,
  "previous-line": -GRID_ROW_SIZE,
  "next-line": GRID_ROW_SIZE,
};

export const selectTestStudy = (
  state: ReturnType<typeof createUserStateApi>,
  testId: string,
) => {
  const test = state.selectTest(testId);

  return {
    id: test.id,
    get currentQuestion(): typeof test.currentQuestion {
      return test.currentQuestion;
    },
    get currentQuestionIndex(): number {
      return test.currentQuestionIndex;
    },
    get currentTab(): UserTestTab | undefined {
      return test.currentTab;
    },
    get focusedOptionIndex(): number | undefined {
      return test.focusedOptionIndex;
    },
    get questionCount(): number {
      return test.questions.length;
    },
    get unansweredCount(): number {
      return test.questions.filter((q) => !q.selectedOptionId).length;
    },
    get isComplete(): boolean {
      return this.unansweredCount === 0;
    },
    get score(): number {
      const correct = test.questions.filter(
        (q) => q.selectedOptionId === q.correctOptionId,
      );
      return Math.round((correct.length / test.questions.length) * 100);
    },
    get isFlagged(): boolean {
      return test.currentQuestion.flagged ?? false;
    },
    get isAnswerRevealed(): boolean {
      return Boolean(test.currentQuestion.selectedOptionId);
    },
    get isExplanationObscured(): boolean {
      return (
        !this.isAnswerRevealed && !test.currentQuestion.isExplanationRevealed
      );
    },
    get isOptionNavigationEnabled(): boolean {
      return (
        test.currentTab !== "navigation" &&
        !this.isAnswerRevealed &&
        test.currentQuestion.options.length > 0
      );
    },
    get navigationItems() {
      return test.questions.map((q) => ({
        id: q.questionId,
        flagged: q.flagged,
        status: !q.selectedOptionId
          ? ("unanswered" as const)
          : q.selectedOptionId === q.correctOptionId
            ? ("correct" as const)
            : ("wrong" as const),
      }));
    },
    toggleTab(tab: UserTestTab): void {
      test.toggleTab(tab);
    },
    closeTab(): void {
      if (test.currentTab) test.toggleTab(test.currentTab);
    },
    goToQuestion(target: keyof typeof QUESTION_OFFSETS | number): void {
      const index =
        typeof target === "number"
          ? target
          : test.currentQuestionIndex + QUESTION_OFFSETS[target];
      if (index === test.currentQuestionIndex) return;
      if (!test.questions[index]) return;
      test.goToQuestion(index);
    },
    selectOption(optionIndex: number): void {
      if (this.isAnswerRevealed) return;
      if (!test.currentQuestion.options[optionIndex]) return;
      test.start();
      test.currentQuestion.selectOption(optionIndex);
    },
    selectOptionById(optionId: string): void {
      const optionIndex = test.currentQuestion.options.findIndex(
        (o) => o.id === optionId,
      );
      this.selectOption(optionIndex);
    },
    cycleOptionFocus(direction: "previous" | "next"): boolean {
      if (!this.isOptionNavigationEnabled) return false;
      const offset = direction === "next" ? 1 : -1;
      const count = test.currentQuestion.options.length;
      const base = test.focusedOptionIndex ?? (offset > 0 ? -1 : 0);
      test.focusedOptionIndex = (base + offset + count) % count;
      return true;
    },
    selectFocusedOption(): void {
      const optionIndex = test.focusedOptionIndex;
      if (!this.isOptionNavigationEnabled || optionIndex === undefined) return;
      this.selectOption(optionIndex);
    },
    finish(): void {
      test.finish();
    },
  };
};
