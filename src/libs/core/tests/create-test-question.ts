import {
  getRandomGenerator,
  getRandomId,
  getRandomShuffler,
} from "../../base/random.ts";
import { renderQuestionExplanation } from "./render-question-explanation.ts";
import type { QuestionBankIndexAnnex } from "../../schemas/question-bank-index/question-bank-index-annex.ts";
import type { QuestionBankIndexQuestion } from "../../schemas/question-bank-index/question-bank-index-question.ts";
import type { Test } from "../../schemas/tests/test.ts";

export const createTestQuestion = ({
  question,
  annexes,
  index = 0,
  seed = getRandomId(),
  forcedVariant,
}: {
  question: QuestionBankIndexQuestion;
  annexes: QuestionBankIndexAnnex[];
  index?: number;
  seed?: string;
  forcedVariant?: number;
}): Test["questions"][number] => {
  const random = getRandomGenerator(`${seed}-variant`);
  const shuffle = getRandomShuffler(seed);
  const variantCount = question.variants.length;
  const variant =
    forcedVariant === undefined
      ? question.variants[Math.floor(random() * variantCount)]
      : question.variants.find((v) => v.variantId === forcedVariant);
  if (!variant) {
    throw new Error(`Unknown variant ${question.id}-V${forcedVariant}`);
  }
  const explanation = renderQuestionExplanation(
    question.explanation,
    variant.variables,
  );

  const shuffledOptions = shuffle(variant.options);
  const correctOption = shuffledOptions.filter((option) => option.correct)[0];
  const wrongOptions = shuffledOptions
    .filter((option) => !option.correct)
    .slice(0, 3);
  const options = shuffle([correctOption, ...wrongOptions]).map(
    ({ id, text }) => ({ id, text }),
  );

  const markdown = `${variant.question}\n${explanation}`;

  return {
    index,
    isFlagged: false,
    isExplanationRevealed: false,
    isResultRevealed: false,
    questionId: getRandomId(getRandomGenerator(`${seed}-id`)),
    templateId: question.id,
    variant: variant.variantId,
    revision: variant.revision,
    variantCount,
    seed,
    question: variant.question,
    explanation,
    correctOptionId: correctOption.id,
    options,
    annexes: annexes.map(({ id, href, width, height }) => {
      const editable = new RegExp(`annex:${id}(:[a-z]+)*:editable\\b`);
      const expandable = new RegExp(`annex:${id}(:[a-z]+)*:expandable\\b`);
      const isEditable = editable.test(markdown);
      const isExpandable = isEditable || expandable.test(markdown);
      return {
        id,
        href,
        width,
        height,
        isExpandable,
        isEditable,
        annotations: [],
      };
    }),
  };
};
