import type { QuestionBankVariantMultipleChoice } from "../../schemas/question-bank-index/question-bank-index-question-variant-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

export const getMultipleChoiceVariantsFromTrueOrFalseTemplate = (
  template: Extract<QuestionBankRawQuestionTemplate, { type: "true-or-false" }>,
): Omit<QuestionBankVariantMultipleChoice, "variantId">[] => {
  return template.statements.map((statement) => {
    return {
      type: "multiple-choice" as const,
      question: [template.question, statement.text]
        .filter((part) => part)
        .join("\n\n"),
      explanation: template.explanation,
      options: [
        {
          id: "true",
          text: "True",
          ...(statement.answer && { correct: true }),
        },
        {
          id: "false",
          text: "False",
          ...(!statement.answer && { correct: true }),
        },
      ],
    };
  });
};
