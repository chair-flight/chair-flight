import { z } from "zod/mini";
import { questionBankNameSchema } from "../question-bank-raw/question-bank-name.ts";
import { questionBankRawQuestionAnnexAnnotationSchema } from "../question-bank-raw/question-bank-raw-question-annex-annotation.ts";
import type { QuestionBankName } from "../question-bank-raw/question-bank-name.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "../question-bank-raw/question-bank-raw-question-annex-annotation.ts";

export type TestQuestionAnnex = QuestionBankRawQuestionAnnexAnnotation;

export type Test = {
  id: string;
  title: string;
  mode: "exam" | "study";
  questionBank: QuestionBankName;
  status: "created" | "started" | "finished";
  createdAtEpochMs: number;
  startedAtEpochMs: number | null;
  finishedAtEpochMs: number | null;
  timeSpentInMs: number;
  timeLimitInMs: number | null;
  passingGrade: number;
  currentQuestionIndex: number;
  questions: {
    index: number;
    questionId: string;
    templateId: string;
    selectedOptionId?: string;
    isFlagged: boolean;
    isExplanationRevealed: boolean;
    isResultRevealed: boolean;
    correctOptionId: string;
    seed: string;
    variant: number;
    revision?: number;
    variantCount: number;
    question: string;
    explanation: string;
    annexes: {
      id: string;
      href: string;
      width: number;
      height: number;
      isExpandable: boolean;
      isEditable: boolean;
      annotations: TestQuestionAnnex[];
    }[];
    options: {
      id: string;
      text: string;
    }[];
  }[];
};

export const testSchema = z.object({
  id: z.string(),
  title: z.string(),
  mode: z.enum(["exam", "study"]),
  questionBank: questionBankNameSchema,
  status: z.enum(["created", "started", "finished"]),
  createdAtEpochMs: z.number(),
  startedAtEpochMs: z.nullable(z.number()),
  finishedAtEpochMs: z.nullable(z.number()),
  timeSpentInMs: z.number(),
  timeLimitInMs: z.nullable(z.number()),
  passingGrade: z.number(),
  currentQuestionIndex: z.int().check(z.nonnegative()),
  questions: z.array(
    z.object({
      index: z.int().check(z.nonnegative()),
      questionId: z.string(),
      templateId: z.string(),
      selectedOptionId: z.optional(z.string()),
      isFlagged: z.boolean(),
      isExplanationRevealed: z.boolean(),
      isResultRevealed: z.boolean(),
      correctOptionId: z.string(),
      seed: z.string(),
      variant: z.number(),
      revision: z.optional(z.int().check(z.positive())),
      variantCount: z.number(),
      question: z.string(),
      explanation: z.string(),
      annexes: z.array(
        z.object({
          id: z.string(),
          href: z.string(),
          width: z.number(),
          height: z.number(),
          isExpandable: z.boolean(),
          isEditable: z.boolean(),
          annotations: z.array(questionBankRawQuestionAnnexAnnotationSchema),
        }),
      ),
      options: z.array(z.object({ id: z.string(), text: z.string() })),
    }),
  ),
}) satisfies z.ZodMiniType<Test>;
