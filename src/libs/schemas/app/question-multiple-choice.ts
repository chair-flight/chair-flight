import type { QuestionBankRawQuestionAnnexAnnotation } from "../content/question-bank-raw-question-annex-annotation.ts";

export type QuestionMultipleChoice = {
  type: "multiple-choice";
  templateId: string;
  variant: number;
  seed: string;
  question: string;
  explanation: string;
  correctOptionId: string;
  options: {
    id: string;
    text: string;
  }[];
  annexes: {
    id: string;
    width: number;
    height: number;
    annotations: QuestionBankRawQuestionAnnexAnnotation[];
  }[];
};
