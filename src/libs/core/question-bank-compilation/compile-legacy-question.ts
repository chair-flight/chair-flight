import { getMultipleChoiceVariantsFromDefinitionTemplate } from "./get-multiple-choice-variants-from-definition-template.ts";
import { getMultipleChoiceVariantsFromMultipleCorrectTemplate } from "./get-multiple-choice-variants-from-multiple-correct-template.ts";
import { getMultipleChoiceVariantsFromOneTwoTemplate } from "./get-multiple-choice-variants-from-one-two-template.ts";
import { getMultipleChoiceVariantsFromSimpleTemplate } from "./get-multiple-choice-variants-from-simple-template.ts";
import { getMultipleChoiceVariantsFromTrueOrFalseTemplate } from "./get-multiple-choice-variants-from-true-or-false-template.ts";
import type { QuestionBankIndexQuestion } from "../../schemas/question-bank-index/question-bank-index-question.ts";
import type { LegacyQuestion } from "../../schemas/question-bank-raw/legacy-question.ts";

export const compileLegacyQuestion = (
  raw: LegacyQuestion,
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
    .map(({ explanation, ...variant }, index) => ({
      variantId: index + 1,
      revision: 1,
      variables: { explanation },
      ...variant,
    }));
  const tags: QuestionBankIndexQuestion["tags"] = [...raw.tags];
  const explained = variants.some((v) => v.variables.explanation.trim());
  if (explained) tags.push("has-explanation");
  if (variants.some((v) => v.question.includes("!["))) tags.push("has-annex");
  if (variants.length > 1) tags.push("has-variants");
  return {
    id: raw.id,
    subjectId: raw.subjectId,
    chapterId: raw.chapterId,
    learningObjectiveIds: raw.learningObjectiveIds,
    relatedQuestionIds: raw.relatedQuestionIds,
    explanation: explained ? "{{explanation}}" : "",
    annexIds: raw.annexes.map(({ id }) => id),
    tags,
    variants,
  };
};
