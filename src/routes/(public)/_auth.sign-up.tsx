import { createFileRoute, Link, redirect } from "@tanstack/react-router";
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
import { ChevronLeftIcon } from "../../libs/ui/components/icons/chevron-left-icon";
import { cn } from "../../libs/ui/utils/cn";
import { getSignUpState } from "../-server/server-functions/get-sign-up-state";
import { userSignIn } from "../-server/server-functions/user-sign-in";
import { userSignUp } from "../-server/server-functions/user-sign-up";
import type { FC, SubmitEvent } from "react";

const SignUpPage: FC = () => {
  const { target, needsUsername } = Route.useLoaderData();
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  const signInWithGoogle = async (): Promise<void> => {
    setBusy(true);
    const result = await userSignIn({ provider: "google", redirect: target });
    if (!result) setBusy(false);
  };

  const signUp = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username"));
    const email = needsUsername ? undefined : String(form.get("email"));
    const password = needsUsername ? undefined : String(form.get("password"));
    setBusy(true);
    const account = { username, email, password, redirect: target };
    const result = await userSignUp(account);
    if (result === "check-email") setSentTo(email);
    if (result !== "signed-in") setBusy(false);
  };

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton breadcrumbs={[{ label: "Sign up" }]} />
      <PageMain className="max-w-sm justify-center">
        <section
          className={cn(
            "flex flex-col gap-4 rounded-2xl border border-rule bg-paper p-8",
          )}
        >
          <div className="relative mb-4 flex justify-center">
            <Link
              to="/sign-in"
              search={{ redirect: target }}
              aria-label="Back to sign in"
              className={cn(
                "absolute inset-y-0 left-0 flex items-center text-muted",
              )}
            >
              <ChevronLeftIcon className="size-5" />
            </Link>
            <h1 className="m-0 text-center text-2xl font-bold">
              {needsUsername ? "Choose a username" : "Sign up"}
            </h1>
          </div>
          {sentTo && (
            <p role="status" className="m-0 text-center text-sm">
              Check {sentTo} for a link to confirm your account.
            </p>
          )}
          {!sentTo && (
            <>
              <form className="flex flex-col gap-2" onSubmit={signUp}>
                <TextInput
                  size="medium"
                  label="Username"
                  placeholder="Username"
                  name="username"
                  autoComplete="username"
                  pattern="[A-Za-z0-9_]{3,20}"
                  title="3 to 20 letters, numbers or underscores"
                  required
                />
                {!needsUsername && (
                  <TextInput
                    size="medium"
                    label="Email"
                    placeholder="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                )}
                {!needsUsername && (
                  <TextInput
                    size="medium"
                    label="Password"
                    placeholder="Password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                  />
                )}
                {!needsUsername && (
                  <p className="m-0 text-center text-xs text-muted">
                    Password must be at least 8 characters long.
                  </p>
                )}
                <Button
                  type="submit"
                  size="medium"
                  variant="primary"
                  className="mt-2"
                  disabled={busy}
                >
                  {needsUsername ? "Continue" : "Create account"}
                </Button>
              </form>
              {!needsUsername && (
                <>
                  <div className="my-4 flex items-center gap-4 text-xs text-muted">
                    <hr className="flex-1 border-0 border-t border-rule" />
                    or
                    <hr className="flex-1 border-0 border-t border-rule" />
                  </div>
                  <Button
                    size="medium"
                    disabled={busy}
                    onClick={signInWithGoogle}
                  >
                    <GoogleIcon />
                    Continue with Google
                  </Button>
                </>
              )}
            </>
          )}
          <hr className="my-4 w-full border-0 border-t border-rule" />
          <p className="m-0 text-center text-xs text-muted">
            By signing up, you agree to the
            <br />
            <Link to="/terms" className="text-accent">
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="text-accent">
              Privacy Policy
            </Link>
          </p>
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

export const Route = createFileRoute("/(public)/_auth/sign-up")({
  component: SignUpPage,
  validateSearch: z.object({
    redirect: z.optional(z.catch(z.string(), "/")),
  }),
  loaderDeps: ({ search }) => ({ path: search.redirect ?? "/" }),
  beforeLoad: async () => ({
    signUp: await getSignUpState().catch(() => null),
  }),
  loader: ({ context, deps }) => {
    const isLocalPath = /^\/(?![/\\])[!-~]*$/.test(deps.path);
    const target = isLocalPath ? deps.path : "/";
    if (context.signUp?.isSignedIn) {
      throw redirect({ href: target, replace: true });
    }
    return { target, needsUsername: Boolean(context.signUp?.needsUsername) };
  },
  head: () => ({ meta: [{ title: "Sign up · Chair Flight" }] }),
});
