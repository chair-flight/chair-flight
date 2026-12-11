import { createMiddleware } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { authMiddleware } from "./auth-middleware";

export const mustBeUser = createMiddleware({ type: "function" })
  .middleware([authMiddleware])
  .server(async ({ next, context }) => {
    if (!context.user) {
      setResponseStatus(401);
      throw new Error("Unauthorized");
    }
    return next();
  });

export const mustBeAdmin = createMiddleware({ type: "function" })
  .middleware([authMiddleware, mustBeUser])
  .server(async ({ next, context }) => {
    if (context.user?.role !== "admin") {
      setResponseStatus(403);
      throw new Error("Unauthorized");
    }
    return next();
  });
