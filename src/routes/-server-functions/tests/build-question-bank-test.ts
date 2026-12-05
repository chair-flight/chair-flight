import { getRandomId, getRandomShuffler } from "../../../libs/base/random";
import { getQuestionAnnexes } from "../../../libs/core/question-bank/get-question-annexes";
import { createTest } from "../../../libs/core/tests/create-test";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import type { QuestionBankName } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import type { Test } from "../../../libs/schemas/tests/test";

export const buildQuestionBankTest = async ({
  questionBank,
  mode,
  title,
  durationInMinutes,
  candidateIds,
  numberOfQuestions,
}: {
  questionBank: QuestionBankName;
  mode: Test["mode"];
  title: string;
  durationInMinutes: number;
  candidateIds: string[];
  numberOfQuestions: number;
}) => {
  const seed = getRandomId();
  const questionIds = getRandomShuffler(seed)(candidateIds).slice(
    0,
    numberOfQuestions,
  );
  if (questionIds.length === 0) {
    throw new Error("No questions match the selected chapters.");
  }
  const index = await QuestionBanks.get(questionBank);
  const questions = questionIds.flatMap(
    (id) => index.questionsMap.get(id) ?? [],
  );
  return createTest({
    questionBank,
    mode,
    title,
    seed,
    durationInMinutes,
    templates: questions.map((question) => ({
      id: question.id,
      templates: question.templates,
      annexes: getQuestionAnnexes(question, questionBank, index.annexes),
    })),
  });
};
