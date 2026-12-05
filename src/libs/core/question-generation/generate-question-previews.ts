import { countQuestionTemplateVariants } from "../question-bank/count-question-template-variants.ts";
import { generateQuestionMultipleChoice } from "./generate-question-multiple-choice.ts";
import type { QuestionBankRawQuestionTemplate } from "../../schemas/question-bank-raw/question-bank-raw-question-template.ts";

export const generateQuestionPreviews = (
  templates: QuestionBankRawQuestionTemplate[],
) =>
  templates.flatMap((template) =>
    Array.from(
      { length: countQuestionTemplateVariants(template) },
      (_, index) => {
        try {
          const { question, options, correctOptionId } =
            generateQuestionMultipleChoice(
              "preview",
              [template],
              index + 1,
              "preview",
            );
          const answer =
            options.find((o) => o.id === correctOptionId)?.text ?? "";
          return { question, answer };
        } catch (error) {
          console.error(`Variant ${index + 1} failed to render.`, error);
          return { question: "Variant failed to render.", answer: "" };
        }
      },
    ),
  );
