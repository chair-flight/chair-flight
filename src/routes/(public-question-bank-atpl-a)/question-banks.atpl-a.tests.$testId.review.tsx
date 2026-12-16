import { createFileRoute } from "@tanstack/react-router";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { TestReviewer } from "../../libs/ui/components/elements/test-reviewer";
import { useTestReview } from "../-ui/hooks/use-test-review";
import { getTestsPageData } from "./question-banks.atpl-a.tests.index";
import type { FC } from "react";

const TestReviewPage: FC = () => {
  const context = Route.useRouteContext();
  const { breadcrumbs } = Route.useLoaderData();
  const review = useTestReview(context.initialTestState);

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <PageMain>
        <TestReviewer
          {...review.reviewer}
          questionLink={(index) => {
            const question = context.initialTestState.questions[index];
            return {
              to: "/question-banks/atpl-a/questions/$question",
              params: { question: question?.templateId ?? "" },
              search: { seed: question?.seed, variant: question?.variant },
            };
          }}
        />
      </PageMain>
      <Modal
        open={review.annexDialog.isOpen}
        onClose={review.annexDialog.close}
      >
        <QuestionAnnexViewer
          {...review.annexDialog.viewer}
          onClose={review.annexDialog.close}
        />
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/review",
)({
  component: TestReviewPage,
  loader: async ({ params }) => {
    const { breadcrumbs } = await getTestsPageData();
    return {
      breadcrumbs: [...breadcrumbs, { label: params.testId, mono: true }],
    };
  },
  head: () => ({ meta: [{ title: "Test review · Chair Flight" }] }),
});
