import { createFileRoute, createLink, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  formatEpochAsDate,
  formatMillisecondsAsClock,
} from "../../libs/base/format-values";
import { getTestScore } from "../../libs/core/tests/get-test-score";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { Button } from "../../libs/ui/components/base/button";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { Toaster } from "../../libs/ui/components/base/toaster";
import { cn } from "../../libs/ui/utils/cn";
import { readLocalStorageUserData } from "../../libs/ui/utils/local-storage-user-data";
import { fetchUserTests } from "../-server/server-functions/fetch-user-tests";
import type { FC } from "react";
import type { Test } from "../../libs/schemas/tests/test";

export const getTestsPageData = createServerFn({ method: "GET" }).handler(
  async () => {
    const index = await QuestionBanks.get("atpl-a");

    return {
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: {
            to: `/question-banks/atpl-a` as const,
          },
        },
        {
          label: "Tests",
          link: {
            to: "/question-banks/atpl-a/tests" as const,
          },
        },
      ],
    };
  },
);

const ButtonLink = createLink(Button);

const describeTest = (test: Test) => {
  const mode = test.mode === "exam" ? "Exam" : "Study session";
  const answered = test.questions.filter(
    (question) => question.selectedOptionId,
  ).length;
  const date = formatEpochAsDate(test.createdAtEpochMs);
  if (test.status === "finished") {
    const { score, passed } = getTestScore(test);
    return `${mode} · ${score}% ${passed ? "passed" : "failed"} · ${date}`;
  }
  const { startedAtEpochMs, timeLimitInMs } = test;
  const isTimed =
    test.mode === "exam" && startedAtEpochMs !== null && timeLimitInMs !== null;
  const remaining = isTimed
    ? ` · ${formatMillisecondsAsClock(
        Math.max(
          0,
          Math.ceil((startedAtEpochMs + timeLimitInMs - Date.now()) / 1000),
        ) * 1000,
        timeLimitInMs >= 60 * 60 * 1000,
      )} left`
    : "";
  return `${mode} · ${answered}/${test.questions.length} answered${remaining} · ${date}`;
};

const TestsPage: FC = () => {
  const { breadcrumbs: trail, tests, storage } = Route.useLoaderData();
  const breadcrumbs = trail.map((item, index) =>
    index === trail.length - 1 ? { ...item, link: undefined } : item,
  );
  const bankTests = tests
    .filter((test) => test.questionBank === "atpl-a")
    .toReversed();

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <main
        data-scroll-reset
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h1 className="m-0 text-2xl font-bold sm:text-3xl">Your tests</h1>
            <ButtonLink to="/question-banks/atpl-a/tests/new" variant="primary">
              New test
            </ButtonLink>
          </div>
          {bankTests.length === 0 ? (
            <p className="m-0 text-sm text-muted">
              {storage === "account"
                ? "No tests yet."
                : "No tests yet. Your last 10 tests are kept in this browser."}
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col p-0 md:gap-3">
              {bankTests.map((test) => (
                <li
                  key={test.id}
                  className={cn(
                    "relative flex items-center gap-4 rounded-xl border border-rule",
                    "bg-paper/80 p-4 backdrop-blur-sm outline-1 -outline-offset-1",
                    "outline-transparent hover:outline-accent",
                    "max-md:rounded-none max-md:border-t-0 max-md:first:rounded-t-xl",
                    "max-md:first:border-t max-md:last:rounded-b-xl",
                  )}
                >
                  <span className="font-mono text-xs text-accent tabular-nums">
                    {test.status === "finished"
                      ? "Review"
                      : test.mode === "exam"
                        ? "Open exam"
                        : "Continue"}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      to="/question-banks/atpl-a/tests/$testId"
                      params={{ testId: test.id }}
                      className={cn(
                        "truncate text-sm font-semibold text-ink no-underline",
                        "after:absolute after:inset-0 after:content-['']",
                      )}
                    >
                      {test.title}
                    </Link>
                    <span className="text-xs text-muted">
                      {describeTest(test)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/",
)({
  component: TestsPage,
  ssr: false,
  loader: async () => {
    const pageData = await getTestsPageData();
    const userTests = await fetchUserTests({
      data: { questionBank: "atpl-a" },
    });
    if (userTests) {
      return { ...pageData, tests: userTests, storage: "account" as const };
    }
    const { error, data } = readLocalStorageUserData();
    if (error) {
      Toaster.error("Due to an app update, we had to erase your local data.");
    }
    return { ...pageData, tests: data.tests, storage: "browser" as const };
  },
  head: () => ({ meta: [{ title: "Tests · Chair Flight" }] }),
});
