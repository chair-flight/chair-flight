import { createFileRoute, createLink, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import {
  formatEpochAsDate,
  formatMillisecondsAsClock,
} from "../../../libs/base/format-values";
import { getExamDeadline } from "../../../libs/core/tests/get-exam-deadline";
import { getTestScore } from "../../../libs/core/tests/get-test-score";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { Button } from "../../../libs/ui/components/base/button";
import { cn } from "../../../libs/ui/utils/cn";
import { usePublicUserLocalData } from "../../-hooks/use-public-user-local-data";
import { buildPageHead } from "../../-utils/build-page-head";
import type { FC } from "react";
import type { Test } from "../../../libs/schemas/tests/test";

const paramsSchema = z.object({ questionBank: questionBankNameSchema });

export const getTestsPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const { questionBank } = data;

    const index = await QuestionBanks.get(questionBank);

    return {
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: {
            to: `/question-banks/${questionBank}` as const,
          },
        },
        {
          label: "Tests",
          link: {
            to: "/question-banks/$questionBank/tests" as const,
            params: { questionBank },
          },
        },
      ],
    };
  });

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
  const remaining =
    test.mode === "exam"
      ? ` · ${formatMillisecondsAsClock(
          Math.max(0, Math.ceil((getExamDeadline(test) - Date.now()) / 1000)) *
            1000,
          test.durationInMs >= 60 * 60 * 1000,
        )} left`
      : "";
  return `${mode} · ${answered}/${test.questions.length} answered${remaining} · ${date}`;
};

const TestsPage: FC = () => {
  const { questionBank } = paramsSchema.parse(Route.useParams());
  const [{ tests }] = usePublicUserLocalData();
  const bankTests = tests
    .filter((test) => test.questionBank === questionBank)
    .toReversed();

  return (
    <main
      data-scroll-reset
      className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="m-0 text-2xl font-bold sm:text-3xl">Your tests</h1>
          <ButtonLink
            to="/question-banks/$questionBank/tests/new"
            params={{ questionBank }}
            variant="primary"
          >
            New test
          </ButtonLink>
        </div>
        {bankTests.length === 0 ? (
          <p className="m-0 text-sm text-muted">
            No tests yet. Your last 10 tests are kept in this browser.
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
                    to="/question-banks/$questionBank/tests/$testId"
                    params={{ questionBank, testId: test.id }}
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
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank/tests/",
)({
  component: TestsPage,
  ssr: false,
  loader: ({ params }) => getTestsPageData({ data: params as ParamsType }),
  head: ({ params }) =>
    buildPageHead({
      title: "Tests · Chair Flight",
      path: `/question-banks/${params.questionBank}/tests`,
    }),
});

type ParamsType = z.infer<typeof paramsSchema>;
