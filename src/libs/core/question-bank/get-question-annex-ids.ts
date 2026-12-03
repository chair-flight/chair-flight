import type { QuestionBankRawQuestion } from "../../schemas/content/question-bank-raw-question.ts";

export const getQuestionAnnexIds = (question: QuestionBankRawQuestion) =>
  [...new Set(question.annexes.map((annex) => annex.annexId))].sort();
