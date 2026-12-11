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
import { userResetPassword } from "../-server/server-functions/user-reset-password";
import type { FC, SubmitEvent } from "react";

const ResetPasswordPage: FC = () => {
  const [busy, setBusy] = useState(false);

  const savePassword = async (
    event: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    setBusy(true);
    const result = await userResetPassword(password);
    if (!result) setBusy(false);
  };

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton breadcrumbs={[{ label: "New password" }]} />
      <PageMain className="max-w-sm justify-center">
        <section
          className={cn(
            "flex flex-col gap-4 rounded-2xl border border-rule bg-paper p-8",
          )}
        >
          <div className="relative mb-4 flex justify-center">
            <Link
              to="/"
              aria-label="Back to home"
              className={cn(
                "absolute inset-y-0 left-0 flex items-center text-muted",
              )}
            >
              <ChevronLeftIcon className="size-5" />
            </Link>
            <h1 className="m-0 text-center text-2xl font-bold">New password</h1>
          </div>
          <form className="flex flex-col gap-2" onSubmit={savePassword}>
            <TextInput
              size="medium"
              label="New password"
              placeholder="New password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
            <p className="m-0 text-center text-xs text-muted">
              Password must be at least 8 characters long.
            </p>
            <Button
              type="submit"
              size="medium"
              variant="primary"
              className="mt-2"
              disabled={busy}
            >
              Save password
            </Button>
          </form>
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

export const Route = createFileRoute("/(public)/_auth/reset-password")({
  component: ResetPasswordPage,
  beforeLoad: async () => ({
    user: await getCurrentUser().catch(() => null),
  }),
  loader: ({ context }) => {
    if (!context.user) throw redirect({ to: "/forgot-password" });
  },
  head: () => ({ meta: [{ title: "New password · Chair Flight" }] }),
});
