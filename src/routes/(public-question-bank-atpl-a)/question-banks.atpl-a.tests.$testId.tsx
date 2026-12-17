import {
  createFileRoute,
  notFound,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { Toaster } from "../../libs/ui/components/base/toaster";
import { readLocalStorageUserData } from "../../libs/ui/utils/local-storage-user-data";
import { fetchUserTest } from "../-server/server-functions/fetch-user-test";

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId",
)({
  component: () => <Outlet />,
  pendingComponent: () => (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader showThemeButton />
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
    const matchedPath = matches.at(-1)?.fullPath;
    const isReviewPage = matchedPath?.endsWith("/review");
    const isStudyPage = matchedPath?.endsWith("/study");
    const isExamPage = matchedPath?.endsWith("/exam");

    const localData = readLocalStorageUserData();
    const localTest = localData.data.tests.find((t) => t.id === params.testId);
    const result = await fetchUserTest(params.testId, localTest);
    if (!result && localData.error) {
      Toaster.error("Due to an app update, we had to erase your local data.");
      throw redirect({ to: "/question-banks/atpl-a/tests" });
    }

    if (!result) throw notFound();
    const { test, storage } = result;

    if (test.questionBank !== "atpl-a") {
      throw redirect({
        to: `/question-banks/${test.questionBank}/tests/$testId`,
        params,
      });
    }
    const isFinished = test.status === "finished";
    if (isFinished && !isReviewPage) {
      throw redirect({
        to: "/question-banks/atpl-a/tests/$testId/review",
        params,
      });
    }
    if (!isFinished && test.mode === "study" && !isStudyPage) {
      throw redirect({
        to: "/question-banks/atpl-a/tests/$testId/study",
        params,
      });
    }
    if (!isFinished && test.mode === "exam" && !isExamPage) {
      throw redirect({
        to: "/question-banks/atpl-a/tests/$testId/exam",
        params,
      });
    }

    return {
      initialTestState: test,
      storage,
      breadcrumbs: ["ATPL", test.title],
    };
  },
});
