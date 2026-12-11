import {
  createFileRoute,
  createLink,
  Link,
  redirect,
} from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod/mini";
import { Button } from "../../libs/ui/components/base/button";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageFooter } from "../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { TextInput } from "../../libs/ui/components/base/text-input";
import { GoogleIcon } from "../../libs/ui/components/color-icons/google-icon";
import { cn } from "../../libs/ui/utils/cn";
import { getCurrentUser } from "../-server/server-functions/get-current-user";
import { userSignIn } from "../-server/server-functions/user-sign-in";
import type { FC, SubmitEvent } from "react";

const ButtonLink = createLink(Button);

const SignInPage: FC = () => {
  const { error: failure } = Route.useSearch();
  const { target } = Route.useLoaderData();
  const [busy, setBusy] = useState(false);

  const signInWithGoogle = async (): Promise<void> => {
    setBusy(true);
    const result = await userSignIn({ provider: "google", redirect: target });
    if (!result) setBusy(false);
  };

  const signInWithPassword = async (
    event: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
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
            "flex flex-col gap-4 rounded-2xl border border-rule bg-paper p-8",
          )}
        >
          <h1 className="m-0 mb-4 text-center text-2xl font-bold">Sign in</h1>
          <form className="flex flex-col gap-2" onSubmit={signInWithPassword}>
            <TextInput
              size="medium"
              label="Email"
              placeholder="Email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            <TextInput
              size="medium"
              label="Password"
              placeholder="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            <Button
              type="submit"
              size="medium"
              variant="primary"
              className="mt-2"
              disabled={busy}
            >
              Sign in
            </Button>
          </form>
          <p className="m-0 text-center text-xs">
            <Link to="/forgot-password" className="text-accent">
              Forgot password?
            </Link>
          </p>
          <div className="my-4 flex items-center gap-4 text-xs text-muted">
            <hr className="flex-1 border-0 border-t border-rule" />
            or
            <hr className="flex-1 border-0 border-t border-rule" />
          </div>
          <Button size="medium" disabled={busy} onClick={signInWithGoogle}>
            <GoogleIcon />
            Continue with Google
          </Button>
          {failure && (
            <p role="alert" className="m-0 text-xs text-danger">
              {failure === "link"
                ? "That link has expired or was already used."
                : "Could not sign you in. Please try again."}
            </p>
          )}
          <div className="my-4 flex items-center gap-4 text-xs text-muted">
            <hr className="flex-1 border-0 border-t border-rule" />
            No account yet?
            <hr className="flex-1 border-0 border-t border-rule" />
          </div>
          <ButtonLink size="medium" to="/sign-up" search={{ redirect: target }}>
            Sign up
          </ButtonLink>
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

export const Route = createFileRoute("/(public)/_auth/sign-in")({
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
