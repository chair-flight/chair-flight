import { createFileRoute } from "@tanstack/react-router";
import { setCookie } from "@tanstack/react-start/server";
import { z } from "zod/mini";
import { getRequestAuth } from "../-server-functions/get-request-auth";

const searchSchema = z.object({
  provider: z.enum(["google", "apple"]),
  redirect: z.optional(z.string()),
});

export const Route = createFileRoute("/(api)/auth/login")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const failed = new Response(null, {
          status: 302,
          headers: { Location: "/login?error=oauth" },
        });
        const search = searchSchema.safeParse(
          Object.fromEntries(url.searchParams),
        );
        if (!search.success) return failed;

        const { data, error } = await getRequestAuth().signInWithOAuth({
          provider: search.data.provider,
          options: {
            redirectTo: `${url.origin}/auth/callback`,
            skipBrowserRedirect: true,
          },
        });
        if (error || !data.url) return failed;
        setCookie("chair-flight-auth-redirect", search.data.redirect ?? "/", {
          path: "/",
          sameSite: "lax",
          httpOnly: true,
          secure: !import.meta.env.DEV,
          maxAge: 10 * 60,
        });
        return new Response(null, {
          status: 302,
          headers: { Location: data.url },
        });
      },
    },
  },
});
