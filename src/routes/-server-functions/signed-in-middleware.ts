import { createMiddleware } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { authMiddleware } from "./auth-middleware";

export const signedInMiddleware = createMiddleware({ type: "function" })
  .middleware([authMiddleware])
  .server(async ({ next, context }) => {
    const { user } = context;
    if (!user) {
      setResponseStatus(401);
      throw new Error("Unauthorized");
    }
    return next({ context: { user } });
  });
