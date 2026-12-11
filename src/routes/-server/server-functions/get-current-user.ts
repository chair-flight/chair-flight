import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "../middleware/auth-middleware";

export const getCurrentUser = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => context.user);
