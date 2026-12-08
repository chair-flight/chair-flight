export type QuestionBankVariantMultipleChoice = {
  type: "multiple-choice";
  variantId: number;
  question: string;
  explanation: string;
  options: {
    id: string;
    text: string;
    correct?: true;
  }[];
};
