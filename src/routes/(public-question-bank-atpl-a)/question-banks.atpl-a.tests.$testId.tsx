import {
  createFileRoute,
  notFound,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { z } from "zod/mini";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { userState } from "../../libs/ui/user-state/user-state";

const paramsSchema = z.object({
  testId: z.string().check(z.minLength(1)),
});

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId",
)({
  component: () => <Outlet />,
  pendingComponent: () => (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader showLoginButton showThemeButton />
      <main className="flex min-h-0 flex-1 items-center justify-center">
        <div
          role="status"
          aria-label="Loading test"
          className="size-10 animate-spin rounded-full border-4 border-accent/20 border-t-accent"
        />
      </main>
    </PageContainer>
  ),
  pendingMs: 0,
  ssr: false,
  preload: false,
  head: () => ({ meta: [{ title: "Test · Chair Flight" }] }),
  beforeLoad: async ({ params, matches }) => {
    if (paramsSchema.safeParse(params).error) throw notFound();

    const { tests } = userState.get();
    const test = tests.find((t) => t.id === params.testId);
    const matchedPath = matches.at(-1)?.fullPath;

    if (!test) {
      throw notFound();
    }
    if (test.questionBank !== "atpl-a") {
      throw redirect({
        to: `/question-banks/${test.questionBank}/tests/$testId` as const,
        params: { testId: test.id },
      });
    }
    if (test.status === "finished" && !matchedPath?.endsWith("/review")) {
      throw redirect({
        to: "/question-banks/atpl-a/tests/$testId/review",
        params,
      });
    }
    const isRunning = test.status !== "finished";
    if (
      isRunning &&
      test.mode === "study" &&
      !matchedPath?.endsWith("/study")
    ) {
      throw redirect({
        to: "/question-banks/atpl-a/tests/$testId/study",
        params,
      });
    }
    if (isRunning && test.mode === "exam" && !matchedPath?.endsWith("/exam")) {
      throw redirect({
        to: "/question-banks/atpl-a/tests/$testId/exam",
        params,
      });
    }

    return {
      test,
      breadcrumbs: ["ATPL", test.title],
    };
  },
});
