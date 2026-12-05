import {
  getRandomGenerator,
  getRandomId,
  getRandomShuffler,
} from "../../base/random.ts";
import type { QuestionMultipleChoice } from "../../schemas/app/question-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

const MACRO_MATCH = /\{\{\s*([^{}]+?)\s*\}\}/g;

const fillTemplate = (
  text: string,
  context: {
    variables?: Record<string, string | number>;
    wrongAnswersTable?: string;
  },
) => {
  const variables = context.variables ?? {};
  const readVariable = (name: string) => {
    const value = variables[name];
    if (value === undefined) throw new Error(`Unknown variable "${name}".`);
    return String(value);
  };
  return text.replace(MACRO_MATCH, (_, macro: string) => {
    if (macro === "wrong-answers-table") return context.wrongAnswersTable ?? "";
    return readVariable(macro);
  });
};

export const generateQuestionMultipleChoiceFromTemplateSimple = ({
  templateId,
  template,
  variant,
  seed,
}: {
  templateId: string;
  template: Extract<QuestionBankRawQuestionTemplate, { type: "simple" }>;
  variant: number;
  seed: string;
}): QuestionMultipleChoice => {
  const shuffle = getRandomShuffler(seed);
  const random = getRandomGenerator(seed);
  const [{ preset, correctAnswer }] = template.presets
    .flatMap((preset) =>
      preset.correctAnswers.map((correctAnswer) => ({
        preset,
        correctAnswer,
      })),
    )
    .slice(variant - 1);
  const shownWrongAnswers = shuffle(preset.wrongAnswers).slice(0, 3);
  const mistakes = shownWrongAnswers.filter((answer) => answer.mistake);
  const wrongAnswersTable = mistakes.length
    ? [
        "| Answer | Mistake |",
        "| --- | --- |",
        ...mistakes.map((answer) => `| ${answer.text} | ${answer.mistake} |`),
      ].join("\n")
    : "";
  const context = {
    variables: preset.variables,
    wrongAnswersTable,
  };
  const options = shuffle([
    { text: correctAnswer.text, correct: true },
    ...shownWrongAnswers.map((answer) => ({
      text: answer.text,
      correct: false,
    })),
  ]).map((option) => ({ ...option, id: getRandomId(random) }));
  return {
    templateId,
    variant,
    seed,
    type: "multiple-choice",
    question: fillTemplate(template.question, context),
    explanation: fillTemplate(template.explanation, context),
    correctOptionId: options.find((option) => option.correct)?.id ?? "",
    options: options.map(({ id, text }) => ({ id, text })),
    annexes: [],
  };
};
