import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { Toaster } from "../../../libs/ui/components/base/toaster";
import { authMiddleware } from "../middleware/auth-middleware";

const userSignInServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.union([
      z.object({
        provider: z.enum(["google", "apple"]),
        redirect: z.string(),
      }),
      z.object({
        email: z.string(),
        password: z.string(),
        redirect: z.string(),
      }),
    ]),
  )
  .handler(async ({ context, data }) => {
    if (context.user) return null;
    if ("provider" in data) {
      return context.auth.signInWithOAuth(data.provider, data.redirect);
    }
    const { email, password } = data;
    const error = await context.auth.signInWithPassword(email, password);
    return error ? null : data.redirect;
  });

export const userSignIn = async ({
  redirect = "/",
  ...credentials
}: { redirect?: string } & (
  | { provider: "google" | "apple" }
  | { email: string; password: string }
)): Promise<boolean> => {
  const url = await userSignInServerFn({
    data: { ...credentials, redirect },
  });
  if (!url) {
    Toaster.error("Could not sign you in. Please try again.");
    return false;
  } else {
    window.location.assign(url);
    return true;
  }
};
