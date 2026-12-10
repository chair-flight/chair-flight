import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { getSupabaseAuthBrowser } from "../../libs/providers/supabase-auth-browser";
import { Button } from "../../libs/ui/components/base/button";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { AppleIcon } from "../../libs/ui/components/icons/apple-icon";
import { GoogleIcon } from "../../libs/ui/components/icons/google-icon";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import type { Provider } from "@supabase/supabase-js";
import type { FC } from "react";
import type { IconProps } from "../../libs/ui/components/icons/svg-icon";

const OAUTH_PROVIDERS: {
  id: Provider;
  label: string;
  Icon: FC<IconProps>;
}[] = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "apple", label: "Apple", Icon: AppleIcon },
];
const DEV_PASSWORD = "chair-flight-dev";
const DEV_USERS = [
  { email: "admin@chair-flight.test", label: "admin" },
  { email: "student@chair-flight.test", label: "student" },
];

const LoginPage: FC = () => {
  const { redirect = "/" } = Route.useSearch();
  const navigate = useNavigate();
  const { user, ready } = useCurrentUser();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const isLocalPath = redirect.startsWith("/") && !redirect.startsWith("//");
  const target = isLocalPath ? redirect : "/";

  const signIn = async (provider: Provider): Promise<void> => {
    setBusy(true);
    setError(undefined);
    sessionStorage.setItem("chair-flight-auth-redirect", target);
    try {
      const { error: signInError } =
        await getSupabaseAuthBrowser().signInWithOAuth({
          provider,
          options: {
            redirectTo: `${window.location.origin}/auth/callback`,
          },
        });
      if (!signInError) return;
      setError(signInError.message);
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : String(thrown));
    }
    setBusy(false);
  };

  const signInAsDevUser = async (email: string): Promise<void> => {
    setBusy(true);
    setError(undefined);
    const { error: signInError } =
      await getSupabaseAuthBrowser().signInWithPassword({
        email,
        password: DEV_PASSWORD,
      });
    setBusy(false);
    if (signInError) {
      setError(`${signInError.message}. Run pnpm supabase:seed first.`);
    }
  };

  useEffect(() => {
    if (ready && user) navigate({ href: target, replace: true });
  }, [ready, user, target, navigate]);

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton breadcrumbs={[{ label: "Log in" }]} />
      <PageMain className="max-w-sm justify-center">
        <section
          className={cn(
            "flex flex-col gap-2 rounded-2xl border border-rule bg-paper p-6",
          )}
        >
          <h1 className="m-0 text-2xl font-bold">Log in</h1>
          <p className="m-0 mb-2 text-sm text-muted">
            An account is optional. We keep your name and email.
          </p>
          {OAUTH_PROVIDERS.map((provider) => (
            <Button
              key={provider.id}
              size="medium"
              disabled={busy}
              onClick={() => signIn(provider.id)}
            >
              <provider.Icon />
              Continue with {provider.label}
            </Button>
          ))}
          {import.meta.env.DEV && (
            <>
              <p className="m-0 mt-4 text-xs font-semibold text-muted uppercase">
                Local development
              </p>
              {DEV_USERS.map((devUser) => (
                <Button
                  key={devUser.email}
                  size="medium"
                  variant="warning"
                  disabled={busy}
                  onClick={() => signInAsDevUser(devUser.email)}
                >
                  Log in as {devUser.label}
                </Button>
              ))}
            </>
          )}
          {error && (
            <p role="alert" className="m-0 text-xs text-danger">
              {error}
            </p>
          )}
        </section>
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(public)/login")({
  component: LoginPage,
  validateSearch: z.object({
    redirect: z.optional(z.catch(z.string(), "/")),
  }),
  head: () => ({ meta: [{ title: "Log in · Chair Flight" }] }),
});
