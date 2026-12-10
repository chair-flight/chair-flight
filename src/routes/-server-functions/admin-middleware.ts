import { createMiddleware } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { signedInMiddleware } from "./signed-in-middleware";

export const adminMiddleware = createMiddleware({ type: "function" })
  .middleware([signedInMiddleware])
  .server(async ({ next, context }) => {
    if (context.user.role !== "admin") {
      setResponseStatus(403);
      throw new Error("Forbidden");
    }
    return next();
  });
