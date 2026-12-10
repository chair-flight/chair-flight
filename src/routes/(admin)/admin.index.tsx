import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { ForbiddenPage } from "../-error-pages/403";
import { useCurrentUser } from "../-hooks/use-current-user";
import type { FC } from "react";

const CARD_CLASS = cn(
  "flex flex-col gap-1 rounded-2xl border border-rule bg-paper p-4",
  "text-ink no-underline transition-colors hover:border-accent",
);

const AdminPage: FC = () => {
  const navigate = useNavigate();
  const { user, ready } = useCurrentUser();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!ready || user) return;
    navigate({ to: "/login", search: { redirect: "/admin" }, replace: true });
  }, [ready, user, navigate]);

  if (user && !isAdmin) return <ForbiddenPage />;

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[{ label: "Admin" }]}
      />
      <PageMain className="max-w-3xl">
        <h1 className="m-0 text-2xl font-bold sm:text-3xl">Admin</h1>
        {!isAdmin && <p className="m-0 text-sm text-muted">Loading…</p>}
        {isAdmin && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Link to="/admin/analytics" className={CARD_CLASS}>
              <span className="text-base font-bold">Analytics</span>
              <span className="text-sm text-muted">
                Created and completed tests
              </span>
            </Link>
          </div>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(admin)/admin/")({
  ssr: false,
  component: AdminPage,
  head: () => ({ meta: [{ title: "Admin · Chair Flight" }] }),
});
