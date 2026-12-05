import type { QuestionBankRawQuestion } from "../../schemas/question-bank-raw/question-bank-raw-question.ts";

export const ANNEX_REFERENCE =
  /(\]\()annex:(?!\{\{)([^)?}\s:]*)((?::(?:sm|md|lg|editable))*)/g;

// Annex references stay as `annex:<id>` (modifiers move to a `#` fragment);
// the UI looks each id up in the question's annexes.
export const resolveQuestionTemplates = (question: QuestionBankRawQuestion) => {
  const annexIds = new Set(question.annexes.map((annex) => annex.id));
  return JSON.parse(JSON.stringify(question.templates), (_, value) => {
    if (typeof value !== "string") return value;
    return value.replaceAll(
      ANNEX_REFERENCE,
      (_match: string, prefix: string, id: string, modifiers: string) => {
        if (!annexIds.has(id)) {
          throw new Error(`${question.id} uses missing annex ${id}.`);
        }
        return `${prefix}annex:${id}${modifiers ? `#${modifiers.slice(1)}` : ""}`;
      },
    );
  }) as QuestionBankRawQuestion["templates"];
};
