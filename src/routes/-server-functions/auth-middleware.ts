import { createMiddleware } from "@tanstack/react-start";
import { readCurrentUser } from "./read-current-user";

export const authMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    return next({ context: { user: await readCurrentUser() } });
  },
);
