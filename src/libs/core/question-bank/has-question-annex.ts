import { isAnnexReferenced } from "./is-annex-referenced.ts";
import type { QuestionBankRawQuestion } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";

// Mirrors the question card: an annex shows with the question when the question
// refers to it, or when the explanation does not claim it.
export const hasQuestionAnnex = (question: QuestionBankRawQuestion) =>
  question.templates.some(({ explanation, ...template }) => {
    const text = JSON.stringify(template);
    const usesTerms =
      template.type === "definition" &&
      template.question.includes("annex:{{term}}");

    return question.annexes.some(
      ({ id }) =>
        !isAnnexReferenced(id, explanation) ||
        isAnnexReferenced(id, text) ||
        (usesTerms && template.options.some((option) => option.term === id)),
    );
  });
