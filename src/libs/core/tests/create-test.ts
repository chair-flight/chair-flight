import { getRandomGenerator, getRandomId } from "../../base/random.ts";
import { createTestQuestion } from "./create-test-question.ts";
import type { QuestionAnnex } from "../../schemas/app/question-annex.ts";
import type { Test } from "../../schemas/app/test.ts";
import type { QuestionBankName } from "../../schemas/content/question-bank-name.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/content/question-bank-raw-question-template.ts";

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
    id: string;
    annexes: QuestionAnnex[];
    templates: QuestionBankRawQuestionTemplate[];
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
    durationInMs: durationInMinutes * 60 * 1000,
    createdAtEpochMs: Date.now(),
    startedAtEpochMs: null,
    finishedAtEpochMs: null,
    questions: templates.map((template) =>
      createTestQuestion({ ...template, seed: getRandomId(random) }),
    ),
  };
};
