import { z } from "zod/mini";
import { questionBankRawQuestionAnnexAnnotationSchema } from "./question-bank-raw-question-annex-annotation.ts";
import { questionBankRawQuestionAnnexAnnotationSvgSchema } from "./question-bank-raw-question-annex-annotation-svg.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "./question-bank-raw-question-annex-annotation.ts";
import type { QuestionBankRawQuestionAnnexAnnotationSvg } from "./question-bank-raw-question-annex-annotation-svg.ts";

export type QuestionBankRawQuestionAnnex = {
  id: string;
  annexId: string;
  viewport?: [number, number, number, number];
  annotations: (
    | QuestionBankRawQuestionAnnexAnnotation
    | QuestionBankRawQuestionAnnexAnnotationSvg
  )[];
};

export const questionBankRawQuestionAnnexSchema = z.strictObject({
  id: z.string(),
  annexId: z.string(),
  viewport: z.optional(
    z.tuple([z.number(), z.number(), z.number(), z.number()]),
  ),
  annotations: z._default(
    z.array(
      z.union([
        questionBankRawQuestionAnnexAnnotationSchema,
        questionBankRawQuestionAnnexAnnotationSvgSchema,
      ]),
    ),
    [],
  ),
}) satisfies z.ZodMiniType<QuestionBankRawQuestionAnnex>;
