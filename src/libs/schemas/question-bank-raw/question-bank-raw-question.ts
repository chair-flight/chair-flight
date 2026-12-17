import { z } from "zod/mini";
import { questionBankRawQuestionAnnexSchema } from "./question-bank-raw-question-annex.ts";

const positiveId = z.int32().check(z.positive());
const questionId = z.string().check(z.regex(/^Q[A-Z]{4}$/));
const text = z.string().check(z.refine((value) => Boolean(value.trim())));
const option = z.strictObject({
  text,
  correct: z.optional(z.boolean()),
});
const activeVariant = z.strictObject({
  id: positiveId,
  status: z.literal("active"),
  revision: positiveId,
  type: z.literal("multiple-choice"),
  question: text,
  variables: z._default(
    z.record(z.string(), z.union([z.number(), z.string()])),
    {},
  ),
  options: z.array(option).check(
    z.refine(
      (options) =>
        options.some((o) => o.correct) && options.some((o) => !o.correct),
      "Expected both correct and incorrect options",
    ),
    z.refine(
      (options) =>
        new Set(options.map((o) => o.text.trim())).size === options.length,
      "Duplicate option",
    ),
  ),
});
const variant = z.discriminatedUnion("status", [
  activeVariant,
  z.strictObject({ id: positiveId, status: z.literal("deleted") }),
]);
const activeQuestion = z.strictObject({
  id: questionId,
  status: z._default(z.literal("active"), "active"),
  subjectId: z.string(),
  chapterId: z.string(),
  explanation: z.string(),
  variants: z.array(variant).check(
    z.refine(
      (items) => items.some((v) => v.status === "active"),
      "Expected an active variant",
    ),
    z.refine(
      (items) =>
        items
          .map((v) => v.id)
          .toSorted((a, b) => a - b)
          .every((id, i) => id === i + 1),
      "Variant IDs must cover 1 to N, including deleted variants",
    ),
  ),
  learningObjectiveIds: z._default(z.array(z.string()), []),
  relatedQuestionIds: z._default(z.array(z.string()), []),
  tags: z._default(z.array(z.literal("hard")), []),
  annexes: z._default(z.array(questionBankRawQuestionAnnexSchema), []),
});
export type QuestionBankRawQuestion = z.infer<typeof activeQuestion>;
export const questionBankRawQuestionSchema = z.union([
  activeQuestion,
  z.strictObject({ id: questionId, status: z.literal("deleted") }),
]);
