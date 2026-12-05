import { z } from "zod/mini";
import { questionBankRawQuestionTemplateSimplePresetSchema } from "./question-bank-raw-question-template-simple-preset.ts";
import type { QuestionBankRawQuestionTemplateSimplePreset } from "./question-bank-raw-question-template-simple-preset.ts";

export type QuestionBankRawQuestionTemplateSimple = {
  type: "simple";
  question: string;
  explanation: string;
  presets: QuestionBankRawQuestionTemplateSimplePreset[];
};

export const questionBankRawQuestionTemplateSimpleSchema = z.strictObject({
  type: z.literal("simple"),
  question: z.string(),
  explanation: z.string(),
  presets: z.array(questionBankRawQuestionTemplateSimplePresetSchema),
}) satisfies z.ZodMiniType<QuestionBankRawQuestionTemplateSimple>;
