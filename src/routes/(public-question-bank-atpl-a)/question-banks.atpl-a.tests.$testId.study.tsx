import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { getTestScore } from "../../libs/core/tests/get-test-score";
import { updateTestProgress } from "../../libs/core/tests/update-test-progress";
import { Button } from "../../libs/ui/components/base/button";
import { Dialog } from "../../libs/ui/components/base/dialog";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { StudySessionHeader } from "../../libs/ui/components/base/study-session-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { useTabs } from "../../libs/ui/hooks/use-tabs";
import { usePublicUserLocalData } from "../-hooks/use-public-user-local-data";
import { recordAnalyticsEvent } from "../-server-functions/record-analytics-event";
import type { FC } from "react";
import type { Test } from "../../libs/schemas/tests/test";
import type { Annex } from "../../libs/ui/types/annex";

type Tab = "info" | "navigation";

const GRID_ROW_SIZE = 10;

const DESKTOP_QUERY = "(min-width: 1024px)";

const TestStudyPage: FC = () => {
  const params = Route.useParams();
  const context = Route.useRouteContext();
  const navigate = useNavigate();
  const [{ tests }, { updateTest: persistTest }] = usePublicUserLocalData();
  const studyStartedAt = useRef(Date.now());
  const annexDisclose = useDisclose();
  const exitDisclose = useDisclose();
  const { currentTab, switchTo } = useTabs<Tab | undefined>(undefined);
  const [selectedAnnex, setSelectedAnnex] = useState<Annex>();
  const [annexEditable, setAnnexEditable] = useState(false);
  const [optionFocus, setOptionFocus] = useState<number | null>(null);
  const [optionFocusQuestion, setOptionFocusQuestion] = useState(0);
  const [revealedQuestionIds, setRevealedQuestionIds] = useState<string[]>([]);
  const onDesktop = useMediaQuery(DESKTOP_QUERY);

  const test = tests.find((item) => item.id === params.testId);
  if (!test) throw notFound();
  const { currentQuestionIndex, questions } = test;
  const current = questions[currentQuestionIndex];
  if (!current) throw notFound();

  const total = questions.length;
  const unansweredCount = questions.filter((q) => !q.selectedOptionId).length;
  const allAnswered = unansweredCount === 0;
  const revealAnswer = Boolean(current.selectedOptionId);
  const explanationObscured =
    onDesktop &&
    !revealAnswer &&
    !revealedQuestionIds.includes(current.questionId);
  const optionCount = current.options.length;
  const lastOptionIndex = Math.max(optionCount - 1, 0);
  const gridNavigationEnabled = currentTab === "navigation";
  const optionNavigationEnabled =
    !gridNavigationEnabled && !revealAnswer && optionCount > 0;
  const shortcutsDisabled = annexDisclose.isOpen || exitDisclose.isOpen;
  const focusedOption =
    optionFocus === null
      ? undefined
      : optionFocusQuestion === currentQuestionIndex
        ? Math.min(optionFocus, lastOptionIndex)
        : 0;
  const navigationItems = questions.map((item) => ({
    id: item.questionId,
    flagged: item.flagged,
    status: !item.selectedOptionId
      ? ("unanswered" as const)
      : item.selectedOptionId === item.correctOptionId
        ? ("correct" as const)
        : ("wrong" as const),
  }));

  const updateTest = (
    changes: Pick<
      Partial<Test>,
      "questions" | "currentQuestionIndex" | "status"
    >,
  ): void => {
    const now = Date.now();
    const nextTest = updateTestProgress(
      test,
      changes,
      studyStartedAt.current,
      now,
    );
    if (nextTest === test) return;
    persistTest(nextTest);
    studyStartedAt.current = now;
    if (nextTest.status !== "finished") return;
    const { score } = getTestScore(nextTest);
    recordAnalyticsEvent({
      name: "finished-test",
      payload: { testId: nextTest.id, score },
    });
  };

  const goToQuestion = (target: "previous" | "next" | number): void => {
    const index =
      typeof target === "number"
        ? target
        : currentQuestionIndex + (target === "previous" ? -1 : 1);
    if (index === currentQuestionIndex) return;
    if (index < 0 || index >= total) return;
    updateTest({ currentQuestionIndex: index });
  };

  const selectOption = (selectedOptionId: string): void => {
    if (revealAnswer) return;
    updateTest({
      questions: questions.map((question, index) => {
        if (index !== currentQuestionIndex) return question;
        return { ...question, selectedOptionId };
      }),
    });
  };

  const toggleFlag = (): void => {
    updateTest({
      questions: questions.map((question, index) => {
        if (index !== currentQuestionIndex) return question;
        return { ...question, flagged: !question.flagged };
      }),
    });
  };

  const finishTest = (): void => {
    updateTest({ status: "finished" });
    navigate({
      to: "/question-banks/atpl-a/tests/$testId/review",
      params,
      replace: true,
    });
  };

  const onAnnexClick = (annex: Annex, editable: boolean): void => {
    setSelectedAnnex(annex);
    setAnnexEditable(editable);
    annexDisclose.open();
  };

  const toggleTab = (tab: Tab) =>
    switchTo(currentTab === tab ? undefined : tab);

  const exit = (): void => {
    const panelOpenOnMobile = !onDesktop && currentTab !== undefined;
    if (panelOpenOnMobile) {
      switchTo(undefined);
      return;
    }
    exitDisclose.open();
  };

  const selectQuestion = (index: number): void => {
    goToQuestion(index);
    if (!onDesktop) switchTo(undefined);
  };

  const selectQuestionFromDialog = (index: number): void => {
    goToQuestion(index);
    switchTo(undefined);
    exitDisclose.close();
  };

  const selectOptionByIndex = (index: number): void => {
    const option = current.options[index];
    if (option) selectOption(option.id);
  };

  const revealExplanation = () =>
    setRevealedQuestionIds((ids) => [...ids, current.questionId]);

  const moveSelection = (offset: -1 | 1): void => {
    if (gridNavigationEnabled) {
      selectQuestion(currentQuestionIndex + offset * GRID_ROW_SIZE);
      return;
    }
    if (!optionNavigationEnabled) return;
    const nextFocus =
      focusedOption === undefined
        ? 0
        : Math.max(0, Math.min(lastOptionIndex, focusedOption + offset));
    setOptionFocus(nextFocus);
    setOptionFocusQuestion(currentQuestionIndex);
  };

  const cycleOptionFocus = (offset: -1 | 1): void => {
    const base = focusedOption ?? (offset > 0 ? -1 : 0);
    setOptionFocus((base + offset + optionCount) % optionCount);
    setOptionFocusQuestion(currentQuestionIndex);
  };

  const selectFocusedOption = (): void => {
    if (!optionNavigationEnabled || focusedOption === undefined) return;
    selectOptionByIndex(focusedOption);
  };

  useKeyboardShortcuts(
    shortcutsDisabled
      ? {}
      : {
          i: () => toggleTab("info"),
          e: () => toggleTab("info"),
          n: () => toggleTab("navigation"),
          f: toggleFlag,
          "1": () => selectOptionByIndex(0),
          "2": () => selectOptionByIndex(1),
          "3": () => selectOptionByIndex(2),
          "4": () => selectOptionByIndex(3),
          a: () => selectOptionByIndex(0),
          b: () => selectOptionByIndex(1),
          c: () => selectOptionByIndex(2),
          d: () => selectOptionByIndex(3),
          arrowup: () => moveSelection(-1),
          arrowdown: () => moveSelection(1),
          arrowleft: () => goToQuestion("previous"),
          arrowright: () => goToQuestion("next"),
          enter: selectFocusedOption,
          " ": selectFocusedOption,
          tab: () => optionNavigationEnabled && cycleOptionFocus(1),
          "shift+tab": () => optionNavigationEnabled && cycleOptionFocus(-1),
        },
  );

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <StudySessionHeader
        breadcrumbs={context.breadcrumbs}
        questionNavigation={{
          currentIndex: currentQuestionIndex,
          total,
          open: currentTab === "navigation",
          onToggle: () => toggleTab("navigation"),
          onPrevious: () => goToQuestion("previous"),
          onNext: () => goToQuestion("next"),
        }}
        exitButton={{ emphasize: allAnswered, onClick: exit }}
      />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody currentTab={currentTab} onTabChange={switchTo}>
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice
              title={current.templateId}
              flagButton={{
                active: current.flagged ?? false,
                onClick: toggleFlag,
              }}
              explanationButton={{
                active: currentTab === "info",
                onClick: () => toggleTab("info"),
              }}
              question={current.question}
              options={current.options}
              annexes={current.annexes}
              selectedOptionId={current.selectedOptionId}
              focusedOptionIndex={focusedOption}
              correctOptionId={current.correctOptionId}
              showResult={revealAnswer}
              disabled={revealAnswer}
              flagged={current.flagged ?? false}
              onOptionClick={selectOption}
              onAnnexClick={onAnnexClick}
            />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation
              explanation={current.explanation}
              obscured={explanationObscured}
              annexes={current.annexes}
              onReveal={revealExplanation}
              onAnnexClick={onAnnexClick}
            />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation
              items={navigationItems}
              currentIndex={currentQuestionIndex}
              onSelect={selectQuestion}
            />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal open={annexDisclose.isOpen} onClose={annexDisclose.close}>
        <QuestionAnnexViewer
          href={selectedAnnex?.href ?? ""}
          width={selectedAnnex?.width}
          height={selectedAnnex?.height}
          editable={annexEditable}
          onClose={annexDisclose.close}
        />
      </Modal>
      <Modal open={exitDisclose.isOpen} onClose={exitDisclose.close}>
        <Dialog
          title="Leave study session"
          onClose={exitDisclose.close}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="medium"
                variant={allAnswered ? "default" : "primary"}
                onClick={exitDisclose.close}
              >
                Keep going
              </Button>
              <Button
                size="medium"
                variant={allAnswered ? "success" : "danger"}
                onClick={finishTest}
              >
                Finish test
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 p-2 text-sm sm:p-4">
            <p className="m-0">
              {allAnswered
                ? "You have answered all questions."
                : `Finishing this test early will mark ${unansweredCount} unanswered ${unansweredCount === 1 ? "question" : "questions"} as wrong.`}
            </p>
            <QuestionNavigation
              items={navigationItems}
              currentIndex={currentQuestionIndex}
              onSelect={selectQuestionFromDialog}
            />
            <p className="m-0">Are you sure you want to finish?</p>
          </div>
        </Dialog>
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/study",
)({
  component: TestStudyPage,
  head: () => ({ meta: [{ title: "Study session · Chair Flight" }] }),
});
