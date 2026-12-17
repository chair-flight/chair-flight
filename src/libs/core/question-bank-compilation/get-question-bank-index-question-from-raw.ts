import type { QuestionBankIndexQuestion } from "../../schemas/question-bank-index/question-bank-index-question.ts";
import type { QuestionBankRawQuestion } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";

export const getQuestionBankIndexQuestionFromRaw = (
  raw: QuestionBankRawQuestion,
): QuestionBankIndexQuestion => {
  const variants = raw.variants
    .filter((v) => v.status === "active")
    .map(({ id, revision, type, question, variables, options }) => ({
      variantId: id,
      revision,
      type,
      question,
      variables,
      options: options.map(({ text, correct }, index) => ({
        id: String(index + 1),
        text,
        ...(correct && { correct: true as const }),
      })),
    }));
  const tags: QuestionBankIndexQuestion["tags"] = [...raw.tags];
  if (raw.explanation.trim()) tags.push("has-explanation");
  if (variants.some((v) => v.question.includes("!["))) tags.push("has-annex");
  if (variants.length > 1) tags.push("has-variants");
  return {
    id: raw.id,
    subjectId: raw.subjectId,
    chapterId: raw.chapterId,
    learningObjectiveIds: raw.learningObjectiveIds,
    relatedQuestionIds: raw.relatedQuestionIds,
    explanation: raw.explanation,
    annexIds: raw.annexes.map((a) => a.id),
    tags,
    variants,
  };
};
