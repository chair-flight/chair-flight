export type QuestionBankVariantMultipleChoice = {
  type: "multiple-choice";
  variantId: number;
  question: string;
  revision: number;
  variables: Record<string, string | number>;
  options: {
    id: string;
    text: string;
    correct?: true;
  }[];
};
