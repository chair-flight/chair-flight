import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { Toaster } from "../../../libs/ui/components/base/toaster";
import { authMiddleware } from "../middleware/auth-middleware";

const userSignUpServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      username: z.string().check(z.regex(/^[A-Za-z0-9_]{3,20}$/)),
      email: z.optional(z.email()),
      password: z.optional(z.string().check(z.minLength(8), z.maxLength(72))),
      redirect: z.string(),
    }),
  )
  .handler(
    async ({
      context,
      data,
    }): Promise<{ error: string } | { needsConfirmation: boolean }> => {
      if (context.user) return { needsConfirmation: false };
      const { username, email, password, redirect } = data;
      if (email && password) {
        const account = { email, username, password, redirect };
        return context.auth.signUp(account);
      }
      const error = await context.auth.chooseUsername(username);
      return error ? { error } : { needsConfirmation: false };
    },
  );

export const userSignUp = async ({
  redirect = "/",
  ...account
}: {
  redirect?: string;
  username: string;
  email?: string;
  password?: string;
}): Promise<"signed-in" | "check-email" | "failed"> => {
  const result = await userSignUpServerFn({
    data: { ...account, redirect },
  });
  if ("error" in result) {
    Toaster.error(result.error);
    return "failed";
  } else if (result.needsConfirmation) {
    return "check-email";
  } else {
    window.location.assign(redirect);
    return "signed-in";
  }
};
