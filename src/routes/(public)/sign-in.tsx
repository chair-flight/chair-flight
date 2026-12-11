import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod/mini";
import { Button } from "../../libs/ui/components/base/button";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageFooter } from "../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { AppleIcon } from "../../libs/ui/components/color-icons/apple-icon";
import { GoogleIcon } from "../../libs/ui/components/color-icons/google-icon";
import { cn } from "../../libs/ui/utils/cn";
import { getCurrentUser } from "../-server/server-functions/get-current-user";
import { userSignIn } from "../-server/server-functions/user-sign-in";
import type { FC } from "react";

const OAUTH_PROVIDERS = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "apple", label: "Apple", Icon: AppleIcon },
] as const;

const DEV_USERS = [
  { email: "admin@chair-flight.test", label: "admin" },
  { email: "student@chair-flight.test", label: "student" },
];

const SignInPage: FC = () => {
  const { error: failure } = Route.useSearch();
  const { target } = Route.useLoaderData();
  const [busy, setBusy] = useState(false);

  const signIn = async (provider: "google" | "apple"): Promise<void> => {
    setBusy(true);
    const result = await userSignIn({ provider, redirect: target });
    if (!result) setBusy(false);
  };

  const signInAsDevUser = async (email: string): Promise<void> => {
    setBusy(true);
    const password = "chair-flight-dev";
    const result = await userSignIn({ email, password, redirect: target });
    if (!result) setBusy(false);
  };

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton breadcrumbs={[{ label: "Sign in" }]} />
      <PageMain className="max-w-sm justify-center">
        <section
          className={cn(
            "flex flex-col gap-2 rounded-2xl border border-rule bg-paper p-6",
          )}
        >
          <h1 className="m-0 text-2xl font-bold">Sign in</h1>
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
          {import.meta.env.DEV &&
            DEV_USERS.map((devUser) => (
              <Button
                key={devUser.email}
                size="medium"
                variant="warning"
                disabled={busy}
                onClick={() => signInAsDevUser(devUser.email)}
              >
                Sign in as {devUser.label}
              </Button>
            ))}
          {failure && (
            <p role="alert" className="m-0 text-xs text-danger">
              Could not sign you in. Please try again.
            </p>
          )}
        </section>
      </PageMain>
      <PageFooter
        links={[
          { to: "/", label: "Home" },
          { to: "/blog", label: "Blog" },
          { to: "/terms", label: "Terms" },
          { to: "/privacy", label: "Privacy" },
        ]}
      />
    </PageContainer>
  );
};

export const Route = createFileRoute("/(public)/sign-in")({
  component: SignInPage,
  validateSearch: z.object({
    redirect: z.optional(z.catch(z.string(), "/")),
    error: z.catch(z.optional(z.string()), undefined),
  }),
  loaderDeps: ({ search }) => ({ path: search.redirect ?? "/" }),
  beforeLoad: async () => ({
    user: await getCurrentUser().catch(() => null),
  }),
  loader: ({ context, deps }) => {
    const isLocalPath = /^\/(?![/\\])[!-~]*$/.test(deps.path);
    const target = isLocalPath ? deps.path : "/";
    if (context.user) throw redirect({ href: target, replace: true });
    return { target };
  },
  head: () => ({ meta: [{ title: "Sign in · Chair Flight" }] }),
});
