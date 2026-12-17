import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { authMiddleware } from "../middleware/auth-middleware";

const userForgotPasswordServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ email: z.email() }))
  .handler(async ({ context, data }) => {
    if (context.user) return;
    await context.auth.requestPasswordReset(data.email);
  });

export const userForgotPassword = async (email: string): Promise<void> => {
  return userForgotPasswordServerFn({ data: { email } });
};
