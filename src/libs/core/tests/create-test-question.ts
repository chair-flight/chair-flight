import {
  getRandomGenerator,
  getRandomId,
  getRandomShuffler,
} from "../../base/random.ts";
import type { QuestionBankIndexAnnex } from "../../schemas/question-bank-index/question-bank-index-annex.ts";
import type { QuestionBankIndexQuestion } from "../../schemas/question-bank-index/question-bank-index-question.ts";
import type { Test } from "../../schemas/tests/test.ts";

export const createTestQuestion = ({
  question,
  annexes,
  seed = getRandomId(),
  forcedVariant,
}: {
  question: QuestionBankIndexQuestion;
  annexes: QuestionBankIndexAnnex[];
  seed?: string;
  forcedVariant?: number;
}): Test["questions"][number] => {
  const random = getRandomGenerator(`${seed}-variant`);
  const shuffle = getRandomShuffler(seed);
  const variantCount = question.variants.length;
  const variantNumber =
    forcedVariant ?? Math.floor(random() * variantCount) + 1;
  const variant = question.variants[variantNumber - 1] ?? question.variants[0];

  const shuffledOptions = shuffle(variant.options);
  const correctOption = shuffledOptions.filter((option) => option.correct)[0];
  const wrongOptions = shuffledOptions
    .filter((option) => !option.correct)
    .slice(0, 3);
  const options = shuffle([correctOption, ...wrongOptions]).map(
    ({ id, text }) => ({ id, text }),
  );

  return {
    questionId: getRandomId(getRandomGenerator(`${seed}-id`)),
    templateId: question.id,
    variant: variantNumber,
    variantCount,
    seed,
    question: variant.question,
    explanation: variant.explanation,
    correctOptionId: correctOption.id,
    options,
    annexes: annexes.map(({ id, href, width, height }) => ({
      id,
      href,
      width,
      height,
    })),
  };
};
