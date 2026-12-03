import { z } from "zod/mini";
import { questionBankRawQuestionAnnexAnnotationSchema } from "../content/question-bank-raw-question-annex-annotation.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "../content/question-bank-raw-question-annex-annotation.ts";

export type QuestionMultipleChoice = {
  type: "multiple-choice";
  templateId: string;
  variant: number;
  seed: string;
  question: string;
  explanation: string;
  correctOptionId: string;
  options: {
    id: string;
    text: string;
  }[];
  annexes: {
    id: string;
    width: number;
    height: number;
    annotations: QuestionBankRawQuestionAnnexAnnotation[];
  }[];
};

export const questionMultipleChoiceSchema = z.object({
  templateId: z.string(),
  variant: z.number(),
  seed: z.string(),
  type: z.literal("multiple-choice"),
  question: z.string(),
  explanation: z.string(),
  correctOptionId: z.string(),
  options: z.array(z.object({ id: z.string(), text: z.string() })),
  annexes: z.array(
    z.object({
      id: z.string(),
      width: z.number(),
      height: z.number(),
      annotations: z.array(questionBankRawQuestionAnnexAnnotationSchema),
    }),
  ),
}) satisfies z.ZodMiniType<QuestionMultipleChoice>;
