import type { QuestionBankVariantMultipleChoice } from "../../schemas/question-bank-index/question-bank-index-question-variant-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplateMultipleCorrect } from "../../schemas/question-bank-raw/question-bank-raw-question-template-multiple-correct.ts";

export const getMultipleChoiceVariantsFromMultipleCorrectTemplate = (
  template: QuestionBankRawQuestionTemplateMultipleCorrect,
): Omit<QuestionBankVariantMultipleChoice, "variantId">[] => {
  const formatNumbers = (numbers: number[]) => {
    if (numbers.length === 0) return "None";
    if (numbers.length === 1) return String(numbers[0]);
    return `${numbers.slice(0, -1).join(", ")} and ${numbers.at(-1)}`;
  };

  const getSubsets = (size: number) =>
    Array.from({ length: 2 ** size }, (_, index) =>
      Array.from({ length: size }, (_, bit) => bit + 1).filter(
        (bit) => (index >> (bit - 1)) & 1,
      ),
    );

  return template.variants.map(({ show }) => {
    const statements = show.map((optionIndex) => template.options[optionIndex]);
    const correctNumbers = statements.flatMap((statement, index) =>
      statement.correct ? [index + 1] : [],
    );
    const distance = (numbers: number[]) =>
      statements.filter(
        (_, index) =>
          numbers.includes(index + 1) !== correctNumbers.includes(index + 1),
      ).length;
    // Every answer one statement off, so none is predictably left untouched.
    const distractors = getSubsets(statements.length).filter(
      (numbers) =>
        distance(numbers) > 0 &&
        (statements.length < 3 || distance(numbers) === 1),
    );
    const options = [correctNumbers, ...distractors].map((numbers, index) => ({
      id: String(index + 1),
      text: formatNumbers(numbers),
      ...(numbers === correctNumbers && { correct: true as const }),
    }));
    return {
      type: "multiple-choice" as const,
      question: [
        template.question,
        ...statements.map(
          (statement, index) => `${index + 1}) ${statement.text}`,
        ),
      ].join("\n\n"),
      explanation: template.explanation,
      options,
    };
  });
};
