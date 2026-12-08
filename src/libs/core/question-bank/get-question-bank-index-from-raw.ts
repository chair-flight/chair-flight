import { generateQuestionPreviews } from "../question-generation/generate-question-previews.ts";
import type { QuestionBankIndex } from "../../schemas/question-bank-index/question-bank-index.ts";
import type { QuestionBankFile } from "../../schemas/question-bank-raw/question-bank-file.ts";

export const getQuestionBankIndexFromRaw = (
  file: QuestionBankFile,
): QuestionBankIndex => {
  const questions = file.questions.map((question) => {
    const previews = generateQuestionPreviews(question.templates);
    return {
      ...question,
      numberOfVariants: previews.length,
      previews,
    };
  });
  return {
    ...file,
    questions,
    subjectsMap: new Map(file.subjects.map((i) => [i.id, i])),
    chaptersMap: new Map(file.chapters.map((i) => [i.id, i])),
    learningObjectivesMap: new Map(
      file.learningObjectives.map((i) => [i.id, i]),
    ),
    questionsMap: new Map(questions.map((i) => [i.id, i])),
  };
};
