import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { getUserTest } from "../../../libs/data/user-tests/get-user-test";
import { authMiddleware } from "../middleware/auth-middleware";

export const fetchUserTest = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(z.object({ testId: z.string().check(z.maxLength(64)) }))
  .handler(async ({ context, data }) => {
    if (!context.user) return null;
    const test = await getUserTest(context.user.id, data.testId);
    return { test };
  });
