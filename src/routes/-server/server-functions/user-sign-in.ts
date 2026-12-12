import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { Toaster } from "../../../libs/ui/components/base/toaster";
import { authMiddleware } from "../middleware/auth-middleware";

const userSignInServerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.union([
      z.object({
        provider: z.literal("google"),
        redirect: z.string(),
      }),
      z.object({
        email: z.email(),
        password: z.string(),
        redirect: z.string(),
      }),
    ]),
  )
  .handler(
    async ({ context, data }): Promise<{ url: string } | { error: string }> => {
      const failed = { error: "Could not sign you in. Please try again." };
      if (context.user) return { url: data.redirect };
      if ("provider" in data) {
        const url = await context.auth.signInWithGoogle(data.redirect);
        return url ? { url } : failed;
      }
      const result = await context.auth.signInWithPassword(
        data.email,
        data.password,
      );
      if (result === "unconfirmed") {
        return {
          error: "Confirm your email first. Sign up again for a new link.",
        };
      }
      if (result === "failed") return { error: "Wrong email or password." };
      const query = new URLSearchParams({ redirect: data.redirect });
      const isMissingName = result === "needs-username";
      return { url: isMissingName ? `/sign-up?${query}` : data.redirect };
    },
  );

export const userSignIn = async ({
  redirect = "/",
  ...credentials
}: { redirect?: string } & (
  | { provider: "google" }
  | { email: string; password: string }
)): Promise<boolean> => {
  const result = await userSignInServerFn({
    data: { ...credentials, redirect },
  });
  if ("error" in result) {
    Toaster.error(result.error);
    return false;
  } else {
    window.location.assign(result.url);
    return true;
  }
};
