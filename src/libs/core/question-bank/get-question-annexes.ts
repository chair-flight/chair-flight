import type { QuestionAnnex } from "../../schemas/app/question-annex.ts";
import type { QuestionBankRawAnnex } from "../../schemas/question-bank-raw/question-bank-raw-annex.ts";
import type { QuestionBankRawQuestion } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";

export const getQuestionAnnexes = (
  question: QuestionBankRawQuestion,
  questionBank: string,
  bankAnnexes: QuestionBankRawAnnex[],
): QuestionAnnex[] =>
  question.annexes.flatMap(({ id, annexId }) => {
    const annex = bankAnnexes.find((candidate) => candidate.id === annexId);
    if (!annex) return [];
    const { width, height } = annex;
    const href = `/content/annexes/${questionBank}/${id}.svg`;
    return [{ id, href, width, height, annotations: [] }];
  });
