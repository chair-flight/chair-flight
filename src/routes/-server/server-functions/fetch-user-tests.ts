import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { getUserTests } from "../../../libs/data/user-tests/get-user-tests";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { authMiddleware } from "../middleware/auth-middleware";

export const fetchUserTests = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(z.object({ questionBank: questionBankNameSchema }))
  .handler(async ({ context, data }) => {
    if (!context.user) return null;
    return getUserTests(context.user.id, data.questionBank);
  });
