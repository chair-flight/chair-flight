import { createFileRoute, Navigate, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { getTestScore } from "../../../libs/core/tests/get-test-score";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { Modal } from "../../../libs/ui/components/base/modal";
import { QuestionAnnexViewer } from "../../../libs/ui/components/elements/question-annex-viewer";
import { QuestionViewer } from "../../../libs/ui/components/elements/question-viewer";
import { TestReviewer } from "../../../libs/ui/components/elements/test-reviewer";
import { cn } from "../../../libs/ui/utils/cn";
import { usePublicUserLocalData } from "../../-hooks/use-public-user-local-data";
import { useTestAnnex } from "../../-hooks/use-test-annex";
import { buildPageHead } from "../../-utils/build-page-head";
import { getTestsPageData } from "./question-banks.$questionBank.tests.index";
import type { ComponentProps, FC } from "react";
import type { Test } from "../../../libs/schemas/tests/test";

type ReviewNavigation = NonNullable<
  ComponentProps<typeof QuestionViewer>["navigation"]
>;

const noop = () => undefined;

const TestReview: FC<{
  test: Test;
}> = ({ test }) => {
  const { annexModal, annexViewer, onAnnexClick } = useTestAnnex();
  const [questionIndex, setQuestionIndex] = useState<number>();
  const [tab, setTab] = useState<"question" | "explanation">("question");
  const current =
    questionIndex === undefined ? undefined : test.questions[questionIndex];

  const openQuestion = (index: number) => {
    setTab("question");
    setQuestionIndex(index);
  };
  const closeQuestion = () => setQuestionIndex(undefined);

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
  const [{ tests }] = usePublicUserLocalData();
  const test = tests.find((item) => item.id === params.testId);

  if (!test) throw notFound();
  if (test.questionBank !== params.questionBank || test.status !== "finished") {
    return (
      <Navigate
        to="/question-banks/$questionBank/tests/$testId"
        params={{ questionBank: test.questionBank, testId: test.id }}
        replace
      />
    );
  }

  return <TestReview key={test.id} test={test} />;
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank/tests/$testId/review",
)({
  component: TestReviewPage,
  ssr: false,
  loader: async ({ params }) => {
    const { data: questionBank } = questionBankNameSchema.safeParse(
      params.questionBank,
    );
    if (!questionBank) throw notFound();
    const { breadcrumbs } = await getTestsPageData({ data: { questionBank } });
    return {
      breadcrumbs: [...breadcrumbs, { label: params.testId, mono: true }],
    };
  },
  head: () => buildPageHead({ title: "Test review · Chair Flight" }),
});
