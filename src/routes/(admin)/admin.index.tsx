import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getSupabaseCommunity } from "../../libs/providers/supabase-db-community";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import { authMiddleware } from "../-server-functions/auth-middleware";
import type { FC } from "react";

const CARD_CLASS = cn(
  "flex flex-col gap-1 rounded-2xl border border-rule bg-paper p-4",
  "text-ink no-underline transition-colors hover:border-accent",
);

const getAdminPageData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") throw new Error("Admins only.");
    const counts = await getSupabaseCommunity().countCommentsByStatus();
    return {
      pending: counts.find((row) => row.status === "pending")?.comments ?? 0,
    };
  });

const AdminPage: FC = () => {
  const { user, ready } = useCurrentUser();
  const [pending, setPending] = useState<number>();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    const request = { cancelled: false };
    getAdminPageData().then((loaded) => {
      if (!request.cancelled) setPending(loaded.pending);
    });
    return () => {
      request.cancelled = true;
    };
  }, [isAdmin]);

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[{ label: "Admin" }]}
      />
      <PageMain className="max-w-3xl">
        <h1 className="m-0 text-2xl font-bold sm:text-3xl">Admin</h1>
        {!ready && <p className="m-0 text-sm text-muted">Loading…</p>}
        {ready && !user && (
          <Link
            to="/login"
            search={{ redirect: "/admin" }}
            className="text-accent no-underline hover:underline"
          >
            Log in
          </Link>
        )}
        {ready && user && !isAdmin && (
          <p className="m-0 text-sm text-muted">This page is for admins.</p>
        )}
        {isAdmin && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              to="/admin/comments"
              search={{ status: "pending" }}
              className={CARD_CLASS}
            >
              <span className="text-base font-bold">Comment reviews</span>
              <span className="text-sm text-muted">
                {pending === undefined
                  ? "Loading…"
                  : `${pending} awaiting review`}
              </span>
            </Link>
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
