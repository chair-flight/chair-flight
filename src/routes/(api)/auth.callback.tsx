import { createFileRoute } from "@tanstack/react-router";
import { deleteCookie, getCookie } from "@tanstack/react-start/server";
import { authMiddleware } from "../-server/middleware/auth-middleware";

export const Route = createFileRoute("/(api)/auth/callback")({
  server: {
    middleware: [authMiddleware],
    handlers: {
      GET: async ({ context, request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const failed = new Response(null, {
          status: 302,
          headers: { Location: "/sign-in?error=oauth" },
        });
        const stored = getCookie("chair-flight-auth-redirect") ?? "/";
        deleteCookie("chair-flight-auth-redirect");
        if (!code) return failed;

        if (!context.user) {
          const result = await context.auth.exchangeCode(code);
          if (result === "failed") return failed;
          if (result === "needs-username") {
            const query = new URLSearchParams({ redirect: stored });
            return new Response(null, {
              status: 302,
              headers: { Location: `/sign-up?${query}` },
            });
          }
        }
        const target = new URL(stored, url.origin);
        const isSameSite = target.origin === url.origin;
        return new Response(null, {
          status: 302,
          headers: {
            Location: isSameSite ? target.href : "/",
          },
        });
      },
    },
  },
});
