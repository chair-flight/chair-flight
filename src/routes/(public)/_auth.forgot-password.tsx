import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../libs/ui/components/base/button";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageFooter } from "../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { TextInput } from "../../libs/ui/components/base/text-input";
import { ChevronLeftIcon } from "../../libs/ui/components/icons/chevron-left-icon";
import { cn } from "../../libs/ui/utils/cn";
import { getCurrentUser } from "../-server/server-functions/get-current-user";
import { userForgotPassword } from "../-server/server-functions/user-forgot-password";
import type { FC, SubmitEvent } from "react";

const ForgotPasswordPage: FC = () => {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const sendLink = async (
    event: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    setBusy(true);
    await userForgotPassword(email);
    setSent(true);
  };

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton breadcrumbs={[{ label: "Reset password" }]} />
      <PageMain className="max-w-sm justify-center">
        <section
          className={cn(
            "flex flex-col gap-4 rounded-2xl border border-rule bg-paper p-8",
          )}
        >
          <div className="relative mb-4 flex justify-center">
            <Link
              to="/sign-in"
              aria-label="Back to sign in"
              className={cn(
                "absolute inset-y-0 left-0 flex items-center text-muted",
              )}
            >
              <ChevronLeftIcon className="size-5" />
            </Link>
            <h1 className="m-0 text-center text-2xl font-bold">
              Reset password
            </h1>
          </div>
          {sent && (
            <p role="status" className="m-0 text-center text-sm">
              If that email has an account, a reset link is on its way.
            </p>
          )}
          {!sent && (
            <form className="flex flex-col gap-2" onSubmit={sendLink}>
              <TextInput
                size="medium"
                label="Email"
                placeholder="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
              <Button
                type="submit"
                size="medium"
                variant="primary"
                className="mt-2"
                disabled={busy}
              >
                Send reset link
              </Button>
            </form>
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

export const Route = createFileRoute("/(public)/_auth/forgot-password")({
  component: ForgotPasswordPage,
  beforeLoad: async () => ({
    user: await getCurrentUser().catch(() => null),
  }),
  loader: ({ context }) => {
    if (context.user) throw redirect({ to: "/reset-password" });
  },
  head: () => ({ meta: [{ title: "Reset password · Chair Flight" }] }),
});
