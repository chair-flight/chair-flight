import { getRandomGenerator, getRandomId } from "../../base/random.ts";
import { createTestQuestion } from "./create-test-question.ts";
import type { QuestionBankIndexAnnex } from "../../schemas/question-bank-index/question-bank-index-annex.ts";
import type { QuestionBankIndexQuestion } from "../../schemas/question-bank-index/question-bank-index-question.ts";
import type { QuestionBankName } from "../../schemas/question-bank-raw/question-bank-name.ts";
import type { Test } from "../../schemas/tests/test.ts";

export const createTest = ({
  questionBank,
  mode,
  title,
  seed,
  durationInMinutes,
  templates,
}: {
  questionBank: QuestionBankName;
  mode: Test["mode"];
  title: string;
  seed: string;
  durationInMinutes: number;
  templates: {
    question: QuestionBankIndexQuestion;
    annexes: QuestionBankIndexAnnex[];
  }[];
}): Test => {
  const random = getRandomGenerator(seed);
  return {
    id: getRandomId(),
    questionBank,
    title,
    mode,
    status: "created",
    currentQuestionIndex: 0,
    timeSpentInMs: 0,
    timeLimitInMs: mode === "exam" ? durationInMinutes * 60 * 1000 : null,
    passingGrade: 75,
    createdAtEpochMs: Date.now(),
    startedAtEpochMs: null,
    finishedAtEpochMs: null,
    questions: templates.map((template, index) =>
      createTestQuestion({ ...template, index, seed: getRandomId(random) }),
    ),
  };
};
