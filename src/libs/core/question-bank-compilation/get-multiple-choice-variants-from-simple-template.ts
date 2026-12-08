import type { QuestionBankVariantMultipleChoice } from "../../schemas/question-bank-index/question-bank-index-question-variant-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

const MACRO_MATCH = /\{\{\s*([^{}]+?)\s*\}\}/g;

const fillTemplate = (
  text: string,
  context: {
    variables?: Record<string, string | number>;
    wrongAnswersTable?: string;
  },
) => {
  const variables = context.variables ?? {};
  const readVariable = (name: string) => {
    const value = variables[name];
    if (value === undefined) throw new Error(`Unknown variable "${name}".`);
    return String(value);
  };
  return text.replace(MACRO_MATCH, (_, macro: string) => {
    if (macro === "wrong-answers-table") return context.wrongAnswersTable ?? "";
    return readVariable(macro);
  });
};

export const getMultipleChoiceVariantsFromSimpleTemplate = (
  template: Extract<QuestionBankRawQuestionTemplate, { type: "simple" }>,
): Omit<QuestionBankVariantMultipleChoice, "variantId">[] => {
  return template.presets.map((preset) => {
    const mistakes = preset.wrongAnswers.filter((answer) => answer.mistake);
    const wrongAnswersTable = mistakes.length
      ? [
          "| Answer | Mistake |",
          "| --- | --- |",
          ...mistakes.map((answer) => `| ${answer.text} | ${answer.mistake} |`),
        ].join("\n")
      : "";
    const context = {
      variables: preset.variables,
      wrongAnswersTable,
    };
    const options = [
      ...preset.correctAnswers.map(({ text }) => ({
        text,
        correct: true as const,
      })),
      ...preset.wrongAnswers.map(({ text }) => ({ text })),
    ].map((option, index) => ({ ...option, id: String(index + 1) }));
    return {
      type: "multiple-choice" as const,
      question: fillTemplate(template.question, context),
      explanation: fillTemplate(template.explanation, context),
      options,
    };
  });
};
