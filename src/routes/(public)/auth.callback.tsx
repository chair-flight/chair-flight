import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { getSupabaseAuthBrowser } from "../../libs/providers/supabase-auth-browser";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import type { FC } from "react";

// A code is single-use, and dev runs effects twice.
const EXCHANGED_CODES = new Set<string>();

const AuthCallbackPage: FC = () => {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [error, setError] = useState(search.error_description);

  useEffect(() => {
    if (!search.code || EXCHANGED_CODES.has(search.code)) return;
    const code = search.code;
    EXCHANGED_CODES.add(code);
    const exchange = async (): Promise<void> => {
      const auth = getSupabaseAuthBrowser();
      const { error: exchangeError } = await auth.exchangeCodeForSession(code);
      if (exchangeError) {
        return setError("Could not log you in. Please try again.");
      }
      const stored =
        sessionStorage.getItem("chair-flight-auth-redirect") ?? "/";
      sessionStorage.removeItem("chair-flight-auth-redirect");
      const isLocalPath = stored.startsWith("/") && !stored.startsWith("//");
      navigate({ href: isLocalPath ? stored : "/", replace: true });
    };
    exchange();
  }, [search.code, navigate]);

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton breadcrumbs={[{ label: "Log in" }]} />
      <PageMain>
        <p className="m-0 text-center text-sm text-muted">
          {error ?? (search.code ? "Logging you in…" : "Nothing to do here.")}
        </p>
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(public)/auth/callback")({
  component: AuthCallbackPage,
  validateSearch: z.object({
    code: z.optional(z.string()),
    error_description: z.optional(z.string()),
  }),
  head: () => ({ meta: [{ title: "Log in · Chair Flight" }] }),
});
