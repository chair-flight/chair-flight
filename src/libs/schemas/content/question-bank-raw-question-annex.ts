import { z } from "zod/mini";
import { questionBankRawQuestionAnnexAnnotationSchema } from "./question-bank-raw-question-annex-annotation.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "./question-bank-raw-question-annex-annotation.ts";

export type QuestionBankRawQuestionAnnex = {
  id: string;
  annexId: string;
  annotations: QuestionBankRawQuestionAnnexAnnotation[];
};

export const questionBankRawQuestionAnnexSchema = z.strictObject({
  id: z.string(),
  annexId: z.string(),
  annotations: z._default(
    z.array(questionBankRawQuestionAnnexAnnotationSchema),
    [],
  ),
}) satisfies z.ZodMiniType<QuestionBankRawQuestionAnnex>;
