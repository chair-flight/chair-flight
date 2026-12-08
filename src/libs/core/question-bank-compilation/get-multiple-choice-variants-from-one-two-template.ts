import type { QuestionBankVariantMultipleChoice } from "../../schemas/question-bank-index/question-bank-index-question-variant-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

const ONE_TWO_OPTIONS = [
  { text: "One is correct, two is correct", first: true, second: true },
  { text: "One is correct, two is incorrect", first: true, second: false },
  { text: "One is incorrect, two is correct", first: false, second: true },
  { text: "One is incorrect, two is incorrect", first: false, second: false },
];

export const getMultipleChoiceVariantsFromOneTwoTemplate = (
  template: Extract<QuestionBankRawQuestionTemplate, { type: "one-two" }>,
): Omit<QuestionBankVariantMultipleChoice, "variantId">[] => {
  const sentencesByPair = template.pairs.map((pair) => [
    ...pair.right.map((text) => ({ text, correct: true })),
    ...pair.wrong.map((text) => ({ text, correct: false })),
  ]);

  // One variant for every sentence of one pair against every sentence of another.
  return sentencesByPair.flatMap((secondSentences, secondPair) =>
    sentencesByPair.slice(0, secondPair).flatMap((firstSentences) =>
      firstSentences.flatMap((first) =>
        secondSentences.map((second) => {
          const options = ONE_TWO_OPTIONS.map((option, index) => ({
            id: String(index + 1),
            text: option.text,
            ...(option.first === first.correct &&
              option.second === second.correct && { correct: true as const }),
          }));
          return {
            type: "multiple-choice" as const,
            question: [
              template.question,
              `1) ${first.text}`,
              `2) ${second.text}`,
            ].join("\n\n"),
            explanation: template.explanation,
            options,
          };
        }),
      ),
    ),
  );
};
