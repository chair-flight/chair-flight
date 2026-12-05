import { z } from "zod/mini";
import { questionAnnexSchema } from "../app/question-annex.ts";
import { questionBankNameSchema } from "../question-bank-raw/question-bank-name.ts";
import type { QuestionAnnex } from "../app/question-annex.ts";
import type { QuestionBankName } from "../question-bank-raw/question-bank-name.ts";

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
  durationInMs: number;
  currentQuestionIndex: number;
  questions: {
    questionId: string;
    templateId: string;
    selectedOptionId?: string;
    flagged?: boolean;
    correctOptionId: string;
    seed: string;
    variant: number;
    variantCount?: number;
    question: string;
    explanation: string;
    annexes: QuestionAnnex[];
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
      annexes: z.array(questionAnnexSchema),
      options: z.array(z.object({ id: z.string(), text: z.string() })),
    }),
  ),
}) satisfies z.ZodMiniType<Test>;
