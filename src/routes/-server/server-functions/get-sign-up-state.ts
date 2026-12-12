import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "../middleware/auth-middleware";

export const getSignUpState = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(
    async ({
      context,
    }): Promise<{ isSignedIn: boolean; needsUsername: boolean }> => {
      if (context.user) return { isSignedIn: true, needsUsername: false };
      return { isSignedIn: false, needsUsername: context.needsUsername };
    },
  );
