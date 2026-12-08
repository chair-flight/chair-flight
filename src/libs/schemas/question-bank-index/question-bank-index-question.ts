import type { QuestionBankRawQuestionExplicitTags } from "../question-bank-raw/question-bank-raw-question-explicit-tags.ts";
import type { QuestionBankIndexImplicitTags } from "./question-bank-index-question-implicit-tags.ts";
import type { QuestionBankVariantMultipleChoice } from "./question-bank-index-question-variant-multiple-choice.ts";

export type QuestionBankIndexQuestion = {
  id: string;
  subjectId: string;
  chapterId: string;
  learningObjectiveIds: string[];
  relatedQuestionIds: string[];
  externalQuestionIds: string[];
  annexIds: string[];
  tags: (QuestionBankIndexImplicitTags | QuestionBankRawQuestionExplicitTags)[];
  variants: QuestionBankVariantMultipleChoice[];
};
