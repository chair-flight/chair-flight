import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { TestReviewer } from "../../libs/ui/components/elements/test-reviewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useUserState } from "../../libs/ui/hooks/use-user-state";
import { selectTestReview } from "../../libs/ui/user-state/select-test-review";
import { getTestsPageData } from "./question-banks.atpl-a.tests.index";
import type { FC } from "react";
import type { Annex } from "../../libs/ui/types/annex";

const TestReviewPage: FC = () => {
  const params = Route.useParams();
  const { breadcrumbs } = Route.useLoaderData();
  const test = useUserState((state) => selectTestReview(state, params.testId));
  const annexDisclose = useDisclose();
  const [selectedAnnex, setSelectedAnnex] = useState<Annex>();
  const [annexEditable, setAnnexEditable] = useState(false);

  const onAnnexClick = (annex: Annex, editable: boolean): void => {
    setSelectedAnnex(annex);
    setAnnexEditable(editable);
    annexDisclose.open();
  };

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showLoginButton
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <PageMain>
        <TestReviewer
          test={test}
          result={{
            correctAnswers: test.correctCount,
            score: test.score,
            passed: test.isPassed,
          }}
          questionLink={(index) => ({
            to: "/question-banks/atpl-a/questions/$question",
            params: { question: test.questions[index]?.templateId ?? "" },
            search: {
              seed: test.questions[index]?.seed,
              variant: test.questions[index]?.variant,
            },
          })}
          onAnnexClick={onAnnexClick}
        />
      </PageMain>
      <Modal open={annexDisclose.isOpen} onClose={annexDisclose.close}>
        <QuestionAnnexViewer
          href={selectedAnnex?.href ?? ""}
          width={selectedAnnex?.width}
          height={selectedAnnex?.height}
          editable={annexEditable}
          onClose={annexDisclose.close}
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
