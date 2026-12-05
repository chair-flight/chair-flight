import { countQuestionTemplateVariants } from "../question-bank/count-question-template-variants.ts";
import { generateQuestionMultipleChoiceFromTemplateDefinition } from "./generate-question-multiple-choice-from-template-definition.ts";
import { generateQuestionMultipleChoiceFromTemplateMultipleCorrect } from "./generate-question-multiple-choice-from-template-multiple-correct.ts";
import { generateQuestionMultipleChoiceFromTemplateOneTwo } from "./generate-question-multiple-choice-from-template-one-two.ts";
import { generateQuestionMultipleChoiceFromTemplateSimple } from "./generate-question-multiple-choice-from-template-simple.ts";
import { generateQuestionMultipleChoiceFromTemplateTrueOrFalse } from "./generate-question-multiple-choice-from-template-true-or-false.ts";
import type { QuestionMultipleChoice } from "../../schemas/app/question-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

export const generateQuestionMultipleChoice = (
  templateId: string,
  templates: QuestionBankRawQuestionTemplate[],
  variant: number,
  seed: string,
): QuestionMultipleChoice => {
  const templateIndex = templates.findIndex((_, index) => {
    const total = templates
      .slice(0, index + 1)
      .reduce((s, t) => s + countQuestionTemplateVariants(t), 0);
    return total >= variant;
  });
  const template = templates[templateIndex];
  const templateVariant =
    variant -
    templates
      .slice(0, templateIndex)
      .reduce((s, t) => s + countQuestionTemplateVariants(t), 0);
  const input = { templateId, variant: templateVariant, seed };

  switch (template.type) {
    case "simple":
      return generateQuestionMultipleChoiceFromTemplateSimple({
        ...input,
        template,
      });
    case "true-or-false":
      return generateQuestionMultipleChoiceFromTemplateTrueOrFalse({
        ...input,
        template,
      });
    case "one-two":
      return generateQuestionMultipleChoiceFromTemplateOneTwo({
        ...input,
        template,
      });
    case "definition":
      return generateQuestionMultipleChoiceFromTemplateDefinition({
        ...input,
        template,
      });
    case "multiple-correct":
      return generateQuestionMultipleChoiceFromTemplateMultipleCorrect({
        ...input,
        template,
      });
  }
};
