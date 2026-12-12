import { createFileRoute } from "@tanstack/react-router";
import { authMiddleware } from "../-server/middleware/auth-middleware";

export const Route = createFileRoute("/(api)/sign-out")({
  server: {
    middleware: [authMiddleware],
    handlers: {
      GET: async ({ context }) => context.auth.signOut(),
    },
  },
});
