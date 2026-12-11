import { createFileRoute } from "@tanstack/react-router";
import { deleteCookie, getCookie } from "@tanstack/react-start/server";
import { authMiddleware } from "../-server/middleware/auth-middleware";

export const Route = createFileRoute("/(api)/auth/confirm")({
  server: {
    middleware: [authMiddleware],
    handlers: {
      GET: async ({ context, request }) => {
        const url = new URL(request.url);
        const tokenHash = url.searchParams.get("token_hash");
        const type = url.searchParams.get("type");
        const failed = new Response(null, {
          status: 302,
          headers: { Location: "/sign-in?error=link" },
        });
        const isKnownType = type === "email" || type === "recovery";
        if (!tokenHash || !isKnownType) return failed;

        const result = await context.auth.confirmEmail(tokenHash, type);
        if (result === "failed") return failed;

        const stored = getCookie("chair-flight-auth-redirect") ?? "/";
        deleteCookie("chair-flight-auth-redirect");
        const next = type === "recovery" ? "/reset-password" : stored;
        const query = new URLSearchParams({ redirect: next });
        const target = new URL(next, url.origin);
        const isSameSite = target.origin === url.origin;
        const page = isSameSite ? target.href : "/";
        const location =
          result === "needs-username" ? `/sign-up?${query}` : page;
        return new Response(null, {
          status: 302,
          headers: { Location: location },
        });
      },
    },
  },
});
