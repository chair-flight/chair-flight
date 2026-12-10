import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { countDailyTests } from "../../libs/data/analytics/count-daily-tests";
import { AnalyticsTimeChart } from "../../libs/ui/components/base/analytics-time-chart";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { ForbiddenPage } from "../-error-pages/403";
import { useCurrentUser } from "../-hooks/use-current-user";
import { adminMiddleware } from "../-server-functions/admin-middleware";
import type { FC } from "react";

const getAnalyticsData = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async () => {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - 29);
    const counts = await countDailyTests(since);
    const days = Array.from({ length: 30 }, (_, index) => {
      const epochMs = since.getTime() + index * 24 * 60 * 60 * 1000;
      const date = new Date(epochMs).toISOString().slice(0, 10);
      const dayCounts = counts.filter((count) => count.day === date);
      return {
        date,
        created:
          dayCounts.find((count) => count.name === "created-test")?.tests ?? 0,
        completed:
          dayCounts.find((count) => count.name === "finished-test")?.tests ?? 0,
      };
    });
    return { days };
  });

const AdminAnalyticsPage: FC = () => {
  const navigate = useNavigate();
  const { user, ready } = useCurrentUser();
  const [days, setDays] =
    useState<Awaited<ReturnType<typeof getAnalyticsData>>["days"]>();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!ready || user) return;
    navigate({
      to: "/login",
      search: { redirect: "/admin/analytics" },
      replace: true,
    });
  }, [ready, user, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    const request = { cancelled: false };
    getAnalyticsData().then((loaded) => {
      if (!request.cancelled) setDays(loaded.days);
    });
    return () => {
      request.cancelled = true;
    };
  }, [isAdmin]);

  if (user && !isAdmin) return <ForbiddenPage />;

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[
          { label: "Admin", link: { to: "/admin" } },
          { label: "Analytics" },
        ]}
      />
      <PageMain className="max-w-5xl">
        <h1 className="m-0 text-2xl font-bold sm:text-3xl">Analytics</h1>
        {!days && <p className="m-0 text-sm text-muted">Loading…</p>}
        {days && (
          <section
            className={cn(
              "flex flex-col gap-4 rounded-2xl border border-rule bg-paper p-4",
            )}
          >
            <h2 className="m-0 text-base font-bold">
              Created and completed tests
            </h2>
            <AnalyticsTimeChart
              dates={days.map((day) => day.date)}
              series={[
                { label: "Created", values: days.map((day) => day.created) },
                {
                  label: "Completed",
                  values: days.map((day) => day.completed),
                },
              ]}
            />
            <p className="m-0 text-xs text-muted">
              Days are in UTC. A test counts as completed on the day it was
              finished.
            </p>
          </section>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(admin)/admin/analytics")({
  ssr: false,
  component: AdminAnalyticsPage,
  head: () => ({ meta: [{ title: "Analytics · Chair Flight" }] }),
});
