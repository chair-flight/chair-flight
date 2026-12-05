import { useState } from "react";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { useTabs } from "../../libs/ui/hooks/use-tabs";
import { useTestAnnex } from "./use-test-annex";
import { useTestSession } from "./use-test-session";
import type { Test } from "../../libs/schemas/tests/test";

type Tab = "info" | "navigation";

const GRID_ROW_SIZE = 10;
const LOW_TIME_SECONDS = 5 * 60;

const DESKTOP_QUERY = "(min-width: 1024px)";

const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

export const useTestViewer = (
  {
    test,
    updateTest,
  }: {
    test: Test;
    updateTest: (test: Test) => void;
  },
  config: {
    showInformationTab: boolean;
    obscureExplanationUntilAnsweredOnMobile: boolean;
    obscureExplanationUntilAnsweredOnDesktop: boolean;
    showOpenQuestion: boolean;
    showAnswerResult: boolean;
    showQuestionTitle: boolean;
    showTimer: boolean;
  },
) => {
  const {
    showInformationTab,
    obscureExplanationUntilAnsweredOnMobile,
    obscureExplanationUntilAnsweredOnDesktop,
    showOpenQuestion,
    showAnswerResult,
    showQuestionTitle,
    showTimer,
  } = config;

  const session = useTestSession(test, updateTest);
  const annex = useTestAnnex();
  const exitDialog = useDisclose();
  const { currentTab, switchTo } = useTabs<Tab | undefined>(undefined);
  const [optionFocus, setOptionFocus] = useState<number | null>(null);
  const [optionFocusQuestion, setOptionFocusQuestion] = useState(0);
  const [revealedQuestionIds, setRevealedQuestionIds] = useState<string[]>([]);
  const onDesktop = useMediaQuery(DESKTOP_QUERY);

  const { goToQuestion, selectOption, toggleFlag, finishTest } = session;
  const { currentQuestionIndex, questions } = test;
  const current = questions[currentQuestionIndex];
  const total = questions.length;
  const expired = showTimer && session.secondsRemaining === 0;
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
  const shortcutsDisabled =
    annex.annexModal.open || exitDialog.isOpen || expired;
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

  const previousQuestion = () => goToQuestion("previous");
  const nextQuestion = () => goToQuestion("next");

  const selectQuestion = (index: number) => {
    goToQuestion(index);
    if (!isDesktop()) switchTo(undefined);
  };

  const selectQuestionFromDialog = (index: number) => {
    goToQuestion(index);
    switchTo(undefined);
    exitDialog.close();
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

  const secondsRemaining = session.secondsRemaining;

  return {
    viewerHeader: {
      title: test.title,
      time: showTimer
        ? {
            hours: Math.floor(secondsRemaining / 3600),
            minutes: Math.floor((secondsRemaining % 3600) / 60),
            seconds: secondsRemaining % 60,
            warning: secondsRemaining <= LOW_TIME_SECONDS,
          }
        : undefined,
      flag: { flagged: current?.flagged ?? false, onToggle: toggleFlag },
      infoPanel: showInformationTab
        ? { open: currentTab === "info", onToggle: toggleInfo }
        : undefined,
      questionNavigation: {
        currentIndex: currentQuestionIndex,
        total,
        open: currentTab === "navigation",
        onToggle: toggleNavigation,
        onPrevious: previousQuestion,
        onNext: nextQuestion,
      },
      openQuestion:
        showOpenQuestion && current
          ? {
              to: "/question-banks/$questionBank/questions/$question" as const,
              params: {
                questionBank: test.questionBank,
                question: current.templateId,
              },
            }
          : undefined,
      exitReady: total > 0 && answered === total,
      onExit: exitDialog.open,
    },
    viewerBody: { currentTab, onTabChange: switchTo },
    questionMultipleChoice: {
      title: showQuestionTitle ? current?.templateId : undefined,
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
      onAnnexClick: annex.onAnnexClick,
    },
    questionExplanation: {
      explanation: current?.explanation,
      obscured: explanationObscured,
      annexes: current?.annexes,
      onReveal: revealExplanation,
      onAnnexClick: annex.onAnnexClick,
    },
    navigation: {
      items: navigationItems,
      currentIndex: currentQuestionIndex,
      onSelect: selectQuestion,
    },
    exitDialog: {
      open: exitDialog.isOpen && !expired,
      onClose: exitDialog.close,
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
      ...annex.annexModal,
      open: annex.annexModal.open && !expired,
    },
    annexViewer: annex.annexViewer,
    isReady: Boolean(current),
  };
};
