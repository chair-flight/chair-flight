import { createFileRoute, Navigate, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useRef, useState, useSyncExternalStore } from "react";
import { getExamDeadline } from "../../libs/core/tests/get-exam-deadline";
import { getTestScore } from "../../libs/core/tests/get-test-score";
import { updateTestProgress } from "../../libs/core/tests/update-test-progress";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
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

const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

export const getTestStudyPageData = createServerFn({ method: "GET" }).handler(
  async () => {
    const index = await QuestionBanks.get("ppl-a");

    return { shortTitle: index.shortTitle };
  },
);

const TestStudyAttempt: FC<{
  test: Test;
  persistTest: (test: Test) => void;
}> = ({ test, persistTest }) => {
  const { shortTitle } = Route.useLoaderData();
  const showInformationTab = true;
  const obscureExplanationUntilAnsweredOnMobile = false;
  const obscureExplanationUntilAnsweredOnDesktop = true;
  const showAnswerResult = true;
  const showQuestionTitle = true;
  const showTimer = false;

  const studyStartedAt = useRef(Date.now());
  const examDeadline = test.mode === "exam" ? getExamDeadline(test) : undefined;
  const activeDeadline = test.status === "finished" ? undefined : examDeadline;
  const { durationInMs } = test;
  const getSecondsRemaining = () => {
    if (activeDeadline === undefined) return 0;
    const remaining = Math.min(durationInMs, activeDeadline - Date.now());
    return Math.max(0, Math.ceil(remaining / 1000));
  };

  const subscribeToCountdown = (notify: () => void) => {
    if (activeDeadline === undefined) return () => undefined;
    const timeout: { id?: number } = {};
    const scheduleNextSecond = () => {
      window.clearTimeout(timeout.id);
      const remaining = activeDeadline - Date.now();
      if (remaining > 0) {
        timeout.id = window.setTimeout(refresh, remaining % 1000 || 1000);
      }
    };
    const refresh = () => {
      scheduleNextSecond();
      notify();
    };
    scheduleNextSecond();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timeout.id);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  };
  const secondsRemaining = useSyncExternalStore(
    subscribeToCountdown,
    getSecondsRemaining,
  );

  const updateTest = (
    changes: Pick<
      Partial<Test>,
      "questions" | "currentQuestionIndex" | "status"
    >,
  ) => {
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

  const goToQuestion = (target: "previous" | "next" | number) => {
    const index =
      typeof target === "number"
        ? target
        : test.currentQuestionIndex + (target === "previous" ? -1 : 1);
    if (index === test.currentQuestionIndex) return;
    if (index < 0 || index >= test.questions.length) return;
    updateTest({ currentQuestionIndex: index });
  };

  const selectOption = (selectedOptionId: string) => {
    const current = test.questions[test.currentQuestionIndex];
    if (!current?.options.some(({ id }) => id === selectedOptionId)) return;
    if (test.mode === "study" && current.selectedOptionId) return;
    updateTest({
      questions: test.questions.map((question, index) => {
        if (index !== test.currentQuestionIndex) return question;
        return { ...question, selectedOptionId };
      }),
    });
  };

  const toggleFlag = () => {
    updateTest({
      questions: test.questions.map((question, index) => {
        if (index !== test.currentQuestionIndex) return question;
        return { ...question, flagged: !question.flagged };
      }),
    });
  };

  const finishTest = () => {
    updateTest({ status: "finished" });
  };

  const annexDisclose = useDisclose();
  const [annexSelection, setAnnexSelection] = useState<{
    annex?: Annex;
    editable: boolean;
  }>({ editable: false });

  const onAnnexClick = (annex: Annex, editable: boolean) => {
    setAnnexSelection({ annex, editable });
    annexDisclose.open();
  };

  const annexModal = {
    open: annexDisclose.isOpen,
    onClose: annexDisclose.close,
  };
  const annexViewer = {
    href: annexSelection.annex?.href ?? "",
    width: annexSelection.annex?.width,
    height: annexSelection.annex?.height,
    editable: annexSelection.editable,
    onClose: annexDisclose.close,
  };
  const exitDisclose = useDisclose();
  const { currentTab, switchTo } = useTabs<Tab | undefined>(undefined);
  const [optionFocus, setOptionFocus] = useState<number | null>(null);
  const [optionFocusQuestion, setOptionFocusQuestion] = useState(0);
  const [revealedQuestionIds, setRevealedQuestionIds] = useState<string[]>([]);
  const onDesktop = useMediaQuery(DESKTOP_QUERY);

  const { currentQuestionIndex, questions } = test;
  const current = questions[currentQuestionIndex];
  const total = questions.length;
  const expired = showTimer && secondsRemaining === 0;
  const answered = questions.filter((item) => item.selectedOptionId).length;
  const revealAnswer = showAnswerResult && Boolean(current?.selectedOptionId);
  const optionsLocked = revealAnswer || expired;
  const obscureUntilAnswered = onDesktop
    ? obscureExplanationUntilAnsweredOnDesktop
    : obscureExplanationUntilAnsweredOnMobile;
  const explanationObscured =
    obscureUntilAnswered &&
    !current?.selectedOptionId &&
    !revealedQuestionIds.includes(current?.questionId ?? "");
  const lastOptionIndex = (current?.options.length ?? 0) - 1;
  const optionNavigationEnabled =
    currentTab !== "navigation" && !optionsLocked && lastOptionIndex >= 0;
  const gridNavigationEnabled = currentTab === "navigation";
  const shortcutsDisabled = annexModal.open || exitDisclose.isOpen || expired;
  const focusedOption =
    optionFocus === null
      ? undefined
      : optionFocusQuestion === currentQuestionIndex
        ? Math.min(optionFocus, Math.max(lastOptionIndex, 0))
        : 0;

  const toggleTab = (tab: Tab) =>
    switchTo(currentTab === tab ? undefined : tab);

  const toggleInfo = () => toggleTab("info");
  const toggleNavigation = () => toggleTab("navigation");

  const exit = () => {
    const panelOpenOnMobile = !onDesktop && currentTab !== undefined;
    if (panelOpenOnMobile) {
      switchTo(undefined);
      return;
    }
    exitDisclose.open();
  };

  const previousQuestion = () => goToQuestion("previous");
  const nextQuestion = () => goToQuestion("next");

  const selectQuestion = (index: number) => {
    goToQuestion(index);
    if (!isDesktop()) switchTo(undefined);
  };

  const selectQuestionFromDialog = (index: number) => {
    goToQuestion(index);
    switchTo(undefined);
    exitDisclose.close();
  };

  const selectOptionByIndex = (index: number) => {
    const option = current?.options[index];
    if (!option || optionsLocked) return;
    selectOption(option.id);
  };

  const moveOptionFocus = (offset: number) => {
    const next =
      focusedOption === undefined
        ? 0
        : Math.max(0, Math.min(lastOptionIndex, focusedOption + offset));
    setOptionFocus(next);
    setOptionFocusQuestion(currentQuestionIndex);
  };

  const revealExplanation = () => {
    if (!current) return;
    setRevealedQuestionIds((ids) => [...ids, current.questionId]);
  };

  const cycleOptionFocus = (offset: number) => {
    const count = lastOptionIndex + 1;
    const base = focusedOption ?? (offset > 0 ? -1 : 0);
    setOptionFocus((base + offset + count) % count);
    setOptionFocusQuestion(currentQuestionIndex);
  };

  const shortcutInformation = () => {
    if (shortcutsDisabled || !showInformationTab) return;
    toggleInfo();
  };

  const shortcutNavigation = () => {
    if (shortcutsDisabled) return;
    toggleNavigation();
  };

  const shortcutFlag = () => {
    if (shortcutsDisabled) return;
    toggleFlag();
  };

  const shortcutOption1 = () => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(0);
  };

  const shortcutOption2 = () => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(1);
  };

  const shortcutOption3 = () => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(2);
  };

  const shortcutOption4 = () => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(3);
  };

  const shortcutArrowUp = () => {
    if (shortcutsDisabled) return;
    if (gridNavigationEnabled) {
      return selectQuestion(currentQuestionIndex - GRID_ROW_SIZE);
    }
    if (!optionNavigationEnabled) return;
    moveOptionFocus(-1);
  };

  const shortcutArrowDown = () => {
    if (shortcutsDisabled) return;
    if (gridNavigationEnabled) {
      return selectQuestion(currentQuestionIndex + GRID_ROW_SIZE);
    }
    if (!optionNavigationEnabled) return;
    moveOptionFocus(1);
  };

  const shortcutArrowLeft = () => {
    if (shortcutsDisabled) return;
    previousQuestion();
  };

  const shortcutArrowRight = () => {
    if (shortcutsDisabled) return;
    nextQuestion();
  };

  const shortcutTab = () => {
    if (shortcutsDisabled || !optionNavigationEnabled) return;
    cycleOptionFocus(1);
  };

  const shortcutShiftTab = () => {
    if (shortcutsDisabled || !optionNavigationEnabled) return;
    cycleOptionFocus(-1);
  };

  const shortcutEnter = () => {
    if (shortcutsDisabled || !optionNavigationEnabled) return;
    if (focusedOption === undefined) return;
    selectOptionByIndex(focusedOption);
  };

  const shortcuts = {
    i: shortcutInformation,
    e: shortcutInformation,
    n: shortcutNavigation,
    f: shortcutFlag,
    "1": shortcutOption1,
    "2": shortcutOption2,
    "3": shortcutOption3,
    "4": shortcutOption4,
    a: shortcutOption1,
    b: shortcutOption2,
    c: shortcutOption3,
    d: shortcutOption4,
    arrowup: shortcutArrowUp,
    arrowdown: shortcutArrowDown,
    arrowleft: shortcutArrowLeft,
    arrowright: shortcutArrowRight,
    enter: shortcutEnter,
    " ": shortcutEnter,
    tab: shortcutTab,
    "shift+tab": shortcutShiftTab,
  };

  const navigationItems = questions.map((item) => ({
    id: item.questionId,
    flagged: item.flagged,
    status: !item.selectedOptionId
      ? ("unanswered" as const)
      : !showAnswerResult
        ? ("answered" as const)
        : item.selectedOptionId === item.correctOptionId
          ? ("correct" as const)
          : ("wrong" as const),
  }));

  useKeyboardShortcuts(shortcuts);

  const viewer = {
    viewerHeader: {
      breadcrumbs: [
        shortTitle,
        test.title.replace(/ (study session|exam)$/, ""),
      ],
      questionNavigation: {
        currentIndex: currentQuestionIndex,
        total,
        open: currentTab === "navigation",
        onToggle: toggleNavigation,
        onPrevious: previousQuestion,
        onNext: nextQuestion,
      },
      exitButton: {
        emphasize: total > 0 && answered === total,
        onClick: exit,
      },
    },
    viewerBody: { currentTab, onTabChange: switchTo },
    questionMultipleChoice: {
      title: showQuestionTitle ? current?.templateId : undefined,
      flagButton: {
        active: current?.flagged ?? false,
        onClick: toggleFlag,
      },
      explanationButton: showInformationTab
        ? { active: currentTab === "info", onClick: toggleInfo }
        : undefined,
      question: current?.question ?? "",
      options: current?.options ?? [],
      explanation: current?.explanation,
      annexes: current?.annexes,
      selectedOptionId: current?.selectedOptionId,
      focusedOptionIndex: focusedOption,
      correctOptionId: current?.correctOptionId,
      showResult: revealAnswer,
      disabled: optionsLocked,
      flagged: current?.flagged ?? false,
      onOptionClick: selectOption,
      onAnnexClick: onAnnexClick,
    },
    questionExplanation: {
      explanation: current?.explanation,
      obscured: explanationObscured,
      annexes: current?.annexes,
      onReveal: revealExplanation,
      onAnnexClick: onAnnexClick,
    },
    navigation: {
      items: navigationItems,
      currentIndex: currentQuestionIndex,
      onSelect: selectQuestion,
    },
    exitDialog: {
      open: exitDisclose.isOpen && !expired,
      onClose: exitDisclose.close,
      onFinish: finishTest,
      complete: total > 0 && answered === total,
      unanswered: total - answered,
      navigation: {
        items: navigationItems,
        currentIndex: currentQuestionIndex,
        onSelect: selectQuestionFromDialog,
      },
    },
    timeUpDialog: { open: expired, onFinish: finishTest },
    annexModal: {
      ...annexModal,
      open: annexModal.open && !expired,
    },
    annexViewer,
    isReady: Boolean(current),
  };

  const { exitDialog, timeUpDialog } = viewer;
  const exam = test.mode === "exam";

  if (!viewer.isReady) throw notFound();

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <StudySessionHeader {...viewer.viewerHeader} />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody {...viewer.viewerBody}>
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice {...viewer.questionMultipleChoice} />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation {...viewer.questionExplanation} />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation {...viewer.navigation} />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal {...viewer.annexModal}>
        <QuestionAnnexViewer {...viewer.annexViewer} />
      </Modal>
      <Modal open={exitDialog.open} onClose={exitDialog.onClose}>
        <Dialog
          title={exam ? "Leave exam" : "Leave study session"}
          onClose={exitDialog.onClose}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="medium"
                variant={exitDialog.complete ? "default" : "primary"}
                onClick={exitDialog.onClose}
              >
                Keep going
              </Button>
              <Button
                size="medium"
                variant={exitDialog.complete ? "success" : "danger"}
                onClick={exitDialog.onFinish}
              >
                Finish test
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 p-2 text-sm sm:p-4">
            <p className="m-0">
              {exitDialog.complete
                ? "You have answered all questions."
                : `Finishing this ${exam ? "exam" : "test"} early will mark ${exitDialog.unanswered} unanswered ${exitDialog.unanswered === 1 ? "question" : "questions"} as wrong.`}
            </p>
            <QuestionNavigation {...exitDialog.navigation} />
            <p className="m-0">Are you sure you want to finish?</p>
          </div>
        </Dialog>
      </Modal>
      <Modal open={timeUpDialog.open} onClose={timeUpDialog.onFinish}>
        <Dialog
          title="Time is up"
          onClose={timeUpDialog.onFinish}
          footer={
            <div className="flex justify-end">
              <Button
                size="medium"
                variant="primary"
                onClick={timeUpDialog.onFinish}
              >
                See results
              </Button>
            </div>
          }
        >
          <p className="m-0 p-2 text-sm sm:p-4">
            The time for this exam has run out.
          </p>
        </Dialog>
      </Modal>
    </PageContainer>
  );
};

const TestStudyPage: FC = () => {
  const params = Route.useParams();
  const [{ tests }, { updateTest }] = usePublicUserLocalData();
  const test = tests.find((item) => item.id === params.testId);

  if (!test) throw notFound();
  if (test.questionBank !== "ppl-a") {
    return (
      <Navigate
        to={`/question-banks/${test.questionBank}/tests/$testId` as const}
        params={{ testId: test.id }}
        replace
      />
    );
  }
  if (test.status === "finished") {
    return (
      <Navigate
        to="/question-banks/ppl-a/tests/$testId/review"
        params={params}
        replace
      />
    );
  }
  if (test.mode === "exam") {
    return (
      <Navigate
        to="/question-banks/ppl-a/tests/$testId/exam"
        params={params}
        replace
      />
    );
  }

  return (
    <TestStudyAttempt key={test.id} test={test} persistTest={updateTest} />
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-ppl-a)/question-banks/ppl-a/tests/$testId/study",
)({
  component: TestStudyPage,
  loader: () => getTestStudyPageData(),
  ssr: false,
  head: () => ({ meta: [{ title: "Study session · Chair Flight" }] }),
});
