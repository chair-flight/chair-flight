import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getSupabaseAnalytics } from "../../libs/providers/supabase-db-analytics";
import { AnalyticsTimeChart } from "../../libs/ui/components/base/analytics-time-chart";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const getAnalyticsData = createServerFn({ method: "GET" }).handler(async () => {
  if (!import.meta.env.DEV) throw notFound();
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 29);
  const analytics = getSupabaseAnalytics();
  const counts = await analytics.countDailyTests(since);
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
  const { days } = Route.useLoaderData();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <PublicHeader
        showThemeButton
        breadcrumbs={[{ label: "Admin" }, { label: "Analytics" }]}
      />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-2 sm:p-8">
        <h1 className="m-0 text-2xl font-bold sm:text-3xl">Analytics</h1>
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
              { label: "Completed", values: days.map((day) => day.completed) },
            ]}
          />
          <p className="m-0 text-xs text-muted">
            Days are in UTC. A test counts as completed on the day it was
            finished.
          </p>
        </section>
      </main>
    </div>
  );
};

export const Route = createFileRoute("/(admin)/admin/analytics")({
  component: AdminAnalyticsPage,
  loader: () => getAnalyticsData(),
  head: () =>
    buildPageHead({
      title: "Analytics · Chair Flight",
      path: "/admin/analytics",
    }),
});
