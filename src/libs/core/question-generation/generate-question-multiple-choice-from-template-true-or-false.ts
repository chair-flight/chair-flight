import { getRandomShuffler } from "../../base/random.ts";
import type { QuestionMultipleChoice } from "../../schemas/app/question-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

export const generateQuestionMultipleChoiceFromTemplateTrueOrFalse = ({
  templateId,
  template,
  variant,
  seed,
}: {
  templateId: string;
  template: Extract<QuestionBankRawQuestionTemplate, { type: "true-or-false" }>;
  variant: number;
  seed: string;
}): QuestionMultipleChoice => {
  const statement = template.statements[variant - 1];
  return {
    templateId,
    variant,
    seed,
    type: "multiple-choice",
    question: [template.question, statement.text]
      .filter((part) => part)
      .join("\n\n"),
    explanation: template.explanation,
    correctOptionId: statement.answer ? "true" : "false",
    options: getRandomShuffler(seed)([
      { id: "true", text: "True" },
      { id: "false", text: "False" },
    ]),
    annexes: [],
  };
};
