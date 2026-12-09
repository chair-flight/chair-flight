import { createFileRoute, Navigate, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { getTestScore } from "../../libs/core/tests/get-test-score";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { QuestionViewer } from "../../libs/ui/components/elements/question-viewer";
import { TestReviewer } from "../../libs/ui/components/elements/test-reviewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { cn } from "../../libs/ui/utils/cn";
import { usePublicUserLocalData } from "../-hooks/use-public-user-local-data";
import { buildPageHead } from "../-utils/build-page-head";
import { getTestsPageData } from "./question-banks.atpl-a.tests.index";
import type { ComponentProps, FC } from "react";
import type { Test } from "../../libs/schemas/tests/test";
import type { Annex } from "../../libs/ui/types/annex";

type ReviewNavigation = NonNullable<
  ComponentProps<typeof QuestionViewer>["navigation"]
>;

const noop = () => undefined;

const TestReview: FC<{
  test: Test;
}> = ({ test }) => {
  const { isOpen, open, close } = useDisclose();
  const [selection, setSelection] = useState<{
    annex?: Annex;
    editable: boolean;
  }>({ editable: false });
  const [questionIndex, setQuestionIndex] = useState<number>();
  const [tab, setTab] = useState<"question" | "explanation">("question");
  const current =
    questionIndex === undefined ? undefined : test.questions[questionIndex];

  const openQuestion = (index: number) => {
    setTab("question");
    setQuestionIndex(index);
  };
  const closeQuestion = () => setQuestionIndex(undefined);

  const onAnnexClick = (annex: Annex, editable: boolean) => {
    setSelection({ annex, editable });
    open();
  };

  const onNavigation: ReviewNavigation["onNavigation"] = (target) => {
    const index =
      typeof target === "number"
        ? target
        : (questionIndex ?? 0) + (target === "previous" ? -1 : 1);
    if (index >= 0 && index < test.questions.length) setQuestionIndex(index);
  };

  const navigation: ReviewNavigation = {
    currentQuestionIndex: questionIndex ?? 0,
    totalQuestions: test.questions.length,
    statuses: test.questions.map((item) =>
      item.selectedOptionId === item.correctOptionId ? "correct" : "wrong",
    ),
    flags: test.questions.map((item) => item.flagged),
    onNavigation,
  };
  const annexModal = { open: isOpen, onClose: close };
  const annexViewer = {
    href: selection.annex?.href ?? "",
    width: selection.annex?.width,
    height: selection.annex?.height,
    editable: selection.editable,
    onClose: close,
  };
  const result = getTestScore(test);
  const goBack = { label: "Back to test review", onClick: closeQuestion };
  const information = { explanation: current?.explanation };
  const question = {
    question: current?.question ?? "",
    title: current?.templateId,
    options: current?.options ?? [],
    explanation: current?.explanation,
    annexes: current?.annexes,
    selectedOptionId: current?.selectedOptionId,
    correctOptionId: current?.correctOptionId,
    showResult: true,
    disabled: true,
    onOptionClick: noop,
    onAnnexClick,
  };

  return (
    <main
      data-scroll-reset
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
        "overflow-hidden",
      )}
    >
      <div
        hidden={Boolean(current)}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <TestReviewer
          test={test}
          result={result}
          onAnnexClick={onAnnexClick}
          onOpenQuestion={openQuestion}
        />
      </div>
      {current ? (
        <QuestionViewer
          tab={tab}
          onTabChange={setTab}
          question={question}
          navigation={navigation}
          information={information}
          annexModal={annexModal}
          annexViewer={annexViewer}
          onAnnexClick={onAnnexClick}
          goBack={goBack}
        />
      ) : (
        <Modal {...annexModal}>
          <QuestionAnnexViewer {...annexViewer} />
        </Modal>
      )}
    </main>
  );
};

const TestReviewPage: FC = () => {
  const params = Route.useParams();
  const { breadcrumbs: trail } = Route.useLoaderData();
  const [{ tests }] = usePublicUserLocalData();
  const test = tests.find((item) => item.id === params.testId);

  if (!test) throw notFound();
  if (test.questionBank !== "atpl-a" || test.status !== "finished") {
    return (
      <Navigate
        to={`/question-banks/${test.questionBank}/tests/$testId` as const}
        params={{ testId: test.id }}
        replace
      />
    );
  }

  const breadcrumbs = trail.map((item, index) =>
    index === trail.length - 1 ? { ...item, link: undefined } : item,
  );

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <TestReview key={test.id} test={test} />
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/review",
)({
  component: TestReviewPage,
  ssr: false,
  loader: async ({ params }) => {
    const { breadcrumbs } = await getTestsPageData();
    return {
      breadcrumbs: [...breadcrumbs, { label: params.testId, mono: true }],
    };
  },
  head: () => buildPageHead({ title: "Test review · Chair Flight" }),
});
