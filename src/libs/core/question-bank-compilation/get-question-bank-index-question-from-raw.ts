import { getMultipleChoiceVariantsFromDefinitionTemplate } from "./get-multiple-choice-variants-from-definition-template.ts";
import { getMultipleChoiceVariantsFromMultipleCorrectTemplate } from "./get-multiple-choice-variants-from-multiple-correct-template.ts";
import { getMultipleChoiceVariantsFromOneTwoTemplate } from "./get-multiple-choice-variants-from-one-two-template.ts";
import { getMultipleChoiceVariantsFromSimpleTemplate } from "./get-multiple-choice-variants-from-simple-template.ts";
import { getMultipleChoiceVariantsFromTrueOrFalseTemplate } from "./get-multiple-choice-variants-from-true-or-false-template.ts";
import { getQuestionImplicitTags } from "./get-question-implicit-tags.ts";
import type { QuestionBankIndexQuestion } from "../../schemas/question-bank-index/question-bank-index-question.ts";
import type { QuestionBankRawQuestion } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";

export const getQuestionBankIndexQuestionFromRaw = (
  raw: QuestionBankRawQuestion,
): QuestionBankIndexQuestion => {
  const variants = raw.templates
    .flatMap((template) => {
      switch (template.type) {
        case "simple":
          return getMultipleChoiceVariantsFromSimpleTemplate(template);
        case "true-or-false":
          return getMultipleChoiceVariantsFromTrueOrFalseTemplate(template);
        case "one-two":
          return getMultipleChoiceVariantsFromOneTwoTemplate(template);
        case "definition":
          return getMultipleChoiceVariantsFromDefinitionTemplate(template);
        default:
          return getMultipleChoiceVariantsFromMultipleCorrectTemplate(template);
      }
    })
    .map((variant, index) => ({ variantId: index + 1, ...variant }));

  const implicitTags = getQuestionImplicitTags(raw);

  return {
    id: raw.id,
    subjectId: raw.subjectId,
    chapterId: raw.chapterId,
    learningObjectiveIds: raw.learningObjectiveIds,
    relatedQuestionIds: raw.relatedQuestionIds,
    externalQuestionIds: raw.externalQuestionIds,
    annexIds: raw.annexes.map(({ id }) => id),
    tags: [...new Set([...raw.tags, ...implicitTags])],
    variants,
  };
};
