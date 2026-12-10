import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { Button } from "../../libs/ui/components/base/button";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { AppleIcon } from "../../libs/ui/components/icons/apple-icon";
import { GoogleIcon } from "../../libs/ui/components/icons/google-icon";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import { getRequestAuth } from "../-server-functions/get-request-auth";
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
const DEV_USERS = [
  { email: "admin@chair-flight.test", label: "admin" },
  { email: "student@chair-flight.test", label: "student" },
];

const signInAsDevUser = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string() }))
  .handler(async ({ data }) => {
    if (!import.meta.env.DEV) {
      setResponseStatus(404);
      throw new Error("Not found");
    }
    const { error } = await getRequestAuth().signInWithPassword({
      email: data.email,
      password: "chair-flight-dev",
    });
    return error?.message;
  });

const LoginPage: FC = () => {
  const { redirect = "/", error: failure } = Route.useSearch();
  const navigate = useNavigate();
  const { user, reload } = useCurrentUser();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    failure && "Could not log you in. Please try again.",
  );
  const isLocalPath = /^\/(?![/\\])/.test(redirect);
  const target = isLocalPath ? redirect : "/";

  const signIn = (provider: Provider): void => {
    setBusy(true);
    const query = new URLSearchParams({ provider, redirect: target });
    window.location.assign(`/auth/login?${query}`);
  };

  const logInAsDevUser = async (email: string): Promise<void> => {
    setBusy(true);
    setError(undefined);
    const message = await signInAsDevUser({ data: { email } });
    if (message) {
      setError(`${message}. Run pnpm supabase:seed first.`);
      setBusy(false);
      return;
    }
    await reload();
  };

  useEffect(() => {
    if (user) navigate({ href: target, replace: true });
  }, [user, target, navigate]);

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
            Log in to comment on questions. We keep your name and email.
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
                  onClick={() => logInAsDevUser(devUser.email)}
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
    error: z.catch(z.optional(z.string()), undefined),
  }),
  head: () => ({ meta: [{ title: "Log in · Chair Flight" }] }),
});
