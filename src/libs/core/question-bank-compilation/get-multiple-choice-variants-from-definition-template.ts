import type { QuestionBankVariantMultipleChoice } from "../../schemas/question-bank-index/question-bank-index-question-variant-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

export const getMultipleChoiceVariantsFromDefinitionTemplate = (
  template: Extract<QuestionBankRawQuestionTemplate, { type: "definition" }>,
): Omit<QuestionBankVariantMultipleChoice, "variantId">[] => {
  return template.options.map((correctOption) => {
    const otherOptions = template.options.filter(
      (option) => option !== correctOption,
    );
    const withAnnexes = template.question.includes("annex:{{term}}");
    const fillTerm = (text: string) =>
      text
        .replaceAll("annex:{{term}}", `annex:${correctOption.term}`)
        .replace("{{term}}", correctOption.term)
        .replace("{term}", correctOption.term);
    const wrongOptions = [
      ...otherOptions.map((option) => ({
        id: option.id,
        text: option.definition,
      })),
      ...template.fakeOptions.map((option) => ({
        id: option.id,
        text: option.definition,
      })),
    ];
    const table = [
      `| ${withAnnexes ? "Image" : "Term"} | Meaning |`,
      "| --- | --- |",
      ...template.options.map(
        (option) =>
          `| ${withAnnexes ? `![](annex:${option.term})` : option.term} | ${option.definition} |`,
      ),
    ].join("\n");
    return {
      type: "multiple-choice" as const,
      question: fillTerm(template.question),
      explanation: fillTerm(template.explanation).replace("{table}", table),
      options: [
        { id: correctOption.id, text: correctOption.definition, correct: true },
        ...wrongOptions,
      ],
    };
  });
};
