import type { QuestionBankIndexImplicitTags } from "../../schemas/question-bank-index/question-bank-index-question-implicit-tags.ts";
import type { QuestionBankRawQuestion } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";

export const getQuestionImplicitTags = (question: QuestionBankRawQuestion) => {
  const hasAnnex = question.templates.some((template) =>
    template.question.includes("!["),
  );

  const hasExplanation = question.templates.some(
    (template) => template.explanation.trim() !== "",
  );

  const numberOfVariants = question.templates.reduce((total, template) => {
    switch (template.type) {
      case "simple":
        return total + template.presets.length;
      case "true-or-false":
        return total + template.statements.length;
      case "one-two": {
        const sizes = template.pairs.map(
          (pair) => pair.right.length + pair.wrong.length,
        );
        return sizes.reduce(
          (sum, size, index) =>
            sum + sizes.slice(0, index).reduce((a, b) => a + b, 0) * size,
          total,
        );
      }
      case "definition":
        return total + template.options.length;
      default:
        return total + template.variants.length;
    }
  }, 0);

  const tags: QuestionBankIndexImplicitTags[] = [];
  if (hasAnnex) tags.push("has-annex");
  if (hasExplanation) tags.push("has-explanation");
  if (numberOfVariants > 1) tags.push("has-variants");
  return tags;
};
