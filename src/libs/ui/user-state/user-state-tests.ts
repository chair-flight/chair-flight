import { z } from "zod/mini";

export const testSchema = z.object({
  id: z.string(),
  title: z.string(),
  mode: z.enum(["exam", "study"]),
  questionBank: z.enum(["atpl-a", "ppl-a", "b737", "a320"]),
  status: z.enum(["created", "started", "finished"]),
  createdAtEpochMs: z.number(),
  startedAtEpochMs: z.nullable(z.number()),
  finishedAtEpochMs: z.nullable(z.number()),
  timeSpentInMs: z.number(),
  durationInMs: z.number(),
  currentQuestionIndex: z.int().check(z.nonnegative()),
  questions: z.array(
    z.object({
      questionId: z.string(),
      templateId: z.string(),
      selectedOptionId: z.optional(z.string()),
      flagged: z.optional(z.boolean()),
      correctOptionId: z.string(),
      seed: z.string(),
      variant: z.number(),
      variantCount: z.optional(z.number()),
      question: z.string(),
      explanation: z.string(),
      annexes: z.array(
        z.object({
          id: z.string(),
          href: z.string(),
          width: z.number(),
          height: z.number(),
        }),
      ),
      options: z.array(z.object({ id: z.string(), text: z.string() })),
    }),
  ),
});

export type UserTest = z.infer<typeof testSchema>;

export type UserTestTab = "info" | "navigation" | "comments";

export const selectUserTest = (rawTest: unknown) => {
  const parsed = testSchema.safeParse(rawTest);
  if (!parsed.success) throw new Error("Stored test is invalid");
  const test = parsed.data;

  const questions = test.questions.map((question) => ({
    ...question,
    isExplanationRevealed: false,
    revealExplanation() {
      this.isExplanationRevealed = true;
    },
    selectOption(optionIndex: number) {
      const option = this.options[optionIndex];
      if (!option) throw new Error(`Option ${optionIndex} does not exist`);
      this.selectedOptionId = option.id;
    },
    toggleFlag() {
      this.flagged = !this.flagged;
    },
  }));

  return {
    ...test,
    questions,
    get deadlineEpochMs(): number {
      const startedAt = this.startedAtEpochMs ?? this.createdAtEpochMs;
      if (this.mode === "study") return Number.POSITIVE_INFINITY;
      return startedAt + this.durationInMs;
    },
    currentTab: undefined as UserTestTab | undefined,
    focusedOptionIndex: undefined as number | undefined,
    toggleTab(tab: UserTestTab) {
      this.currentTab = this.currentTab === tab ? undefined : tab;
    },
    get currentQuestion(): (typeof questions)[number] {
      const question = this.questions[this.currentQuestionIndex];
      if (!question) throw new Error("Test has no current question");
      return question;
    },
    goToQuestion(index: number) {
      if (!this.questions[index]) {
        throw new Error(`Question ${index} does not exist`);
      }
      this.currentQuestionIndex = index;
      this.focusedOptionIndex = undefined;
    },
    start() {
      if (this.status !== "created") return;
      const isExam = this.mode === "exam";
      this.startedAtEpochMs = isExam ? this.createdAtEpochMs : Date.now();
      this.status = "started";
    },
    finish() {
      const startedAt = this.startedAtEpochMs ?? this.createdAtEpochMs;
      const finishedAt = Math.min(Date.now(), this.deadlineEpochMs);
      this.timeSpentInMs = Math.max(0, finishedAt - startedAt);
      this.finishedAtEpochMs = finishedAt;
      this.status = "finished";
    },
  };
};
