import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { updateUserTest } from "../../../libs/data/user-tests/update-user-test";
import { testSchema } from "../../../libs/schemas/tests/test";
import { authMiddleware } from "../middleware/auth-middleware";
import type { Test } from "../../../libs/schemas/tests/test";

const SAVE_INTERVAL_MS = 30 * 1000;

const saveUserTestServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(testSchema)
  .handler(async ({ context, data }) => {
    if (!context.user) {
      setResponseStatus(401);
      throw new Error("Unauthorized");
    }
    await updateUserTest(context.user.id, data);
  });

const savedTests = new Map<
  string,
  { answers: string; savedAtEpochMs: number; request: Promise<void> }
>();

export const saveUserTest = async (test: Test): Promise<void> => {
  const answers = JSON.stringify([
    test.status,
    test.currentQuestionIndex,
    test.questions.map((question) => [
      question.selectedOptionId,
      question.isFlagged,
      question.isExplanationRevealed,
      question.isResultRevealed,
    ]),
  ]);
  const previous = savedTests.get(test.id);
  const isUnchanged = previous?.answers === answers;
  const isRecent =
    previous !== undefined &&
    Date.now() - previous.savedAtEpochMs < SAVE_INTERVAL_MS;
  if (previous && isUnchanged && isRecent) return previous.request;

  const request = saveUserTestServerFn({ data: test });
  savedTests.set(test.id, { answers, savedAtEpochMs: Date.now(), request });
  request.catch(() => savedTests.delete(test.id));
  return request;
};
