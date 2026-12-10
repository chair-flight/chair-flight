import { createFileRoute } from "@tanstack/react-router";
import { deleteCookie, getCookie } from "@tanstack/react-start/server";
import { getRequestAuth } from "../-server-functions/get-request-auth";
import { setSignedInMarker } from "../-server-functions/set-signed-in-marker";

export const Route = createFileRoute("/(api)/auth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const failed = new Response(null, {
          status: 302,
          headers: { Location: "/login?error=oauth" },
        });
        const stored = getCookie("chair-flight-auth-redirect") ?? "/";
        deleteCookie("chair-flight-auth-redirect");
        if (!code) return failed;

        const { error } = await getRequestAuth().exchangeCodeForSession(code);
        if (error) return failed;
        setSignedInMarker(true);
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
