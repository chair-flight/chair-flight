import { getRandomGenerator, getRandomId } from "../../base/random.ts";
import { countQuestionTemplateVariants } from "../question-bank/count-question-template-variants.ts";
import { isAnnexReferenced } from "../question-bank/is-annex-referenced.ts";
import { generateQuestionMultipleChoice } from "../question-generation/generate-question-multiple-choice.ts";
import type { QuestionAnnex } from "../../schemas/app/question-annex.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";
import type { Test } from "../../schemas/tests/test.ts";

export const createTestQuestion = ({
  id,
  templates,
  annexes = [],
  seed = getRandomId(),
  forcedVariant,
}: {
  id: string;
  templates: QuestionBankRawQuestionTemplate[];
  annexes?: QuestionAnnex[];
  seed?: string;
  forcedVariant?: number;
}): Test["questions"][number] => {
  const random = getRandomGenerator(`${seed}-variant`);
  const variantCount = templates.reduce(
    (s, t) => s + countQuestionTemplateVariants(t),
    0,
  );
  const variant = forcedVariant ?? Math.floor(random() * variantCount) + 1;
  const { type, ...question } = generateQuestionMultipleChoice(
    id,
    templates,
    variant,
    seed,
  );
  const templatesText = JSON.stringify(templates);
  const shownText = JSON.stringify([
    question.question,
    question.options,
    question.explanation,
  ]);
  // Annexes used only by other variants are left out; unreferenced ones stay
  // attached to the question.
  const shownAnnexes = annexes.filter(
    (annex) =>
      isAnnexReferenced(annex.id, shownText) ||
      (!isAnnexReferenced(annex.id, templatesText) &&
        !templatesText.includes(`"term":${JSON.stringify(annex.id)}`)),
  );
  return {
    questionId: getRandomId(getRandomGenerator(`${seed}-id`)),
    variantCount,
    ...question,
    annexes: shownAnnexes,
  };
};
