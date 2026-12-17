import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { renderQuestionExplanation } from "../../../libs/core/tests/render-question-explanation";
import { getUserTest } from "../../../libs/data/user-tests/get-user-test";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { authMiddleware } from "../middleware/auth-middleware";
import type { Test } from "../../../libs/schemas/tests/test";

const fetchUserTestServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      testId: z.string().check(z.maxLength(64)),
      local: z.optional(
        z.object({
          questionBank: questionBankNameSchema,
          questions: z.array(
            z.object({ templateId: z.string(), variant: z.int() }),
          ),
        }),
      ),
    }),
  )
  .handler(async ({ context, data }) => {
    const accountTest = context.user
      ? await getUserTest(context.user.id, data.testId)
      : null;
    const source = context.user ? accountTest : data.local;
    if (!source) return null;
    const bank = await QuestionBanks.get(source.questionBank);
    const explanations = source.questions.map(({ templateId, variant }) => {
      const question = bank.questionsMap.get(templateId);
      const current = question?.variants.find((v) => v.variantId === variant);
      if (!question || !current) {
        return "This question has been removed from the bank, and as such no explanation is provided.";
      }
      return renderQuestionExplanation(question.explanation, current.variables);
    });
    if (!accountTest) return { accountTest: null, explanations };
    return {
      accountTest: {
        ...accountTest,
        questions: accountTest.questions.map((q, index) => ({
          ...q,
          explanation: explanations[index],
        })),
      },
      explanations: [],
    };
  });

export const fetchUserTest = async (
  testId: string,
  localTest: Test | undefined,
) => {
  const result = await fetchUserTestServerFn({
    data: {
      testId,
      local: localTest && {
        questionBank: localTest.questionBank,
        questions: localTest.questions.map(({ templateId, variant }) => ({
          templateId,
          variant,
        })),
      },
    },
  });
  if (!result) return null;
  const { accountTest, explanations } = result;
  if (accountTest) return { test: accountTest, storage: "account" as const };
  if (!localTest) return null;
  const test = {
    ...localTest,
    questions: localTest.questions.map((question, index) => ({
      ...question,
      explanation: explanations[index],
    })),
  };
  return { test, storage: "browser" as const };
};
