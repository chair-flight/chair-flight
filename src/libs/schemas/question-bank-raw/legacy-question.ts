import { z } from "zod/mini";
import { questionBankRawQuestionAnnexSchema } from "./question-bank-raw-question-annex.ts";
import { questionBankRawQuestionTemplateSchema } from "./question-bank-raw-question-template.ts";
import type { QuestionBankVariantMultipleChoice } from "../question-bank-index/question-bank-index-question-variant-multiple-choice.ts";
import type { QuestionBankRawQuestionAnnex } from "./question-bank-raw-question-annex.ts";
import type { QuestionBankRawQuestionExplicitTags } from "./question-bank-raw-question-explicit-tags.ts";
import type { QuestionBankRawQuestionTemplate } from "./question-bank-raw-question-template.ts";

export type LegacyQuestion = {
  id: string;
  subjectId: string;
  chapterId: string;
  learningObjectiveIds: string[];
  relatedQuestionIds: string[];
  externalQuestionIds: string[];
  tags: QuestionBankRawQuestionExplicitTags[];
  annexes: QuestionBankRawQuestionAnnex[];
  templates: QuestionBankRawQuestionTemplate[];
};

export const legacyQuestionSchema = z.strictObject({
  id: z.string(),
  subjectId: z.string(),
  chapterId: z.string(),
  templates: z.array(questionBankRawQuestionTemplateSchema),
  learningObjectiveIds: z._default(z.array(z.string()), []),
  relatedQuestionIds: z._default(z.array(z.string()), []),
  externalQuestionIds: z._default(z.array(z.string()), []),
  tags: z._default(z.array(z.literal("hard")), []),
  annexes: z._default(z.array(questionBankRawQuestionAnnexSchema), []),
}) satisfies z.ZodMiniType<LegacyQuestion>;

export type LegacyVariant = Omit<
  QuestionBankVariantMultipleChoice,
  "variantId" | "revision" | "variables"
> & { explanation: string };
