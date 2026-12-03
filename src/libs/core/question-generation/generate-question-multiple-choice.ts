import { countQuestionTemplateVariants } from "../question-bank/count-question-template-variants.ts";
import { generateQuestionMultipleChoiceFromTemplateDefinition } from "./generate-question-multiple-choice-from-template-definition.ts";
import { generateQuestionMultipleChoiceFromTemplateMultipleCorrect } from "./generate-question-multiple-choice-from-template-multiple-correct.ts";
import { generateQuestionMultipleChoiceFromTemplateOneTwo } from "./generate-question-multiple-choice-from-template-one-two.ts";
import { generateQuestionMultipleChoiceFromTemplateSimple } from "./generate-question-multiple-choice-from-template-simple.ts";
import { generateQuestionMultipleChoiceFromTemplateTrueOrFalse } from "./generate-question-multiple-choice-from-template-true-or-false.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/content/question-bank-raw-question-template.ts";

export const generateQuestionMultipleChoice = (
  templates: QuestionBankRawQuestionTemplate[],
  variant: number,
  seed: string,
) => {
  const templateIndex = templates.findIndex((_, index) => {
    const total = templates
      .slice(0, index + 1)
      .reduce((s, t) => s + countQuestionTemplateVariants(t), 0);
    return total >= variant;
  });
  const template = templates[templateIndex];
  variant -= templates
    .slice(0, templateIndex)
    .reduce((s, t) => s + countQuestionTemplateVariants(t), 0);
  switch (template.type) {
    case "simple":
      return generateQuestionMultipleChoiceFromTemplateSimple(
        template,
        variant,
        seed,
      );
    case "true-or-false":
      return generateQuestionMultipleChoiceFromTemplateTrueOrFalse(
        template,
        variant,
        seed,
      );
    case "one-two":
      return generateQuestionMultipleChoiceFromTemplateOneTwo(
        template,
        variant,
        seed,
      );
    case "definition":
      return generateQuestionMultipleChoiceFromTemplateDefinition(
        template,
        variant,
        seed,
      );
    case "multiple-correct":
      return generateQuestionMultipleChoiceFromTemplateMultipleCorrect(
        template,
        variant,
        seed,
      );
  }
};
