import { z } from "zod/mini";
import { questionBankRawQuestionAnnexAnnotationSchema } from "../content/question-bank-raw-question-annex-annotation.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "../content/question-bank-raw-question-annex-annotation.ts";

export type QuestionAnnex = {
  id: string;
  href: string;
  width: number;
  height: number;
  annotations: QuestionBankRawQuestionAnnexAnnotation[];
};

export const questionAnnexSchema = z.object({
  id: z.string(),
  href: z.string(),
  width: z.number(),
  height: z.number(),
  annotations: z.array(questionBankRawQuestionAnnexAnnotationSchema),
}) satisfies z.ZodMiniType<QuestionAnnex>;
