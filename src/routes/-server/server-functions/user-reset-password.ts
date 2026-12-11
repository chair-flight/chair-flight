import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { Toaster } from "../../../libs/ui/components/base/toaster";
import { authMiddleware } from "../middleware/auth-middleware";

const userResetPasswordServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      password: z.string().check(z.minLength(8), z.maxLength(72)),
    }),
  )
  .handler(async ({ context, data }) => {
    if (!context.user) return "Sign in first.";
    const error = await context.auth.updatePassword(data.password);
    return error ?? null;
  });

export const userResetPassword = async (password: string): Promise<boolean> => {
  const error = await userResetPasswordServerFn({ data: { password } });
  if (error) {
    Toaster.error(error);
    return false;
  } else {
    window.location.assign("/");
    return true;
  }
};
