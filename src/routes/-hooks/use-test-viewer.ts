import { useCallback, useMemo, useState } from "react";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { useTabs } from "../../libs/ui/hooks/use-tabs";
import { useTestAnnex } from "./use-test-annex";
import { useTestSession } from "./use-test-session";
import type { Test } from "../../libs/schemas/app/test";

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

  const toggleTab = useCallback(
    (tab: Tab) => switchTo(currentTab === tab ? undefined : tab),
    [currentTab, switchTo],
  );

  const toggleInfo = useCallback(() => toggleTab("info"), [toggleTab]);
  const toggleNavigation = useCallback(
    () => toggleTab("navigation"),
    [toggleTab],
  );

  const previousQuestion = useCallback(
    () => goToQuestion("previous"),
    [goToQuestion],
  );
  const nextQuestion = useCallback(() => goToQuestion("next"), [goToQuestion]);

  const selectQuestion = useCallback(
    (index: number) => {
      goToQuestion(index);
      if (!isDesktop()) switchTo(undefined);
    },
    [goToQuestion, switchTo],
  );

  const selectQuestionFromDialog = useCallback(
    (index: number) => {
      goToQuestion(index);
      switchTo(undefined);
      exitDialog.close();
    },
    [goToQuestion, switchTo, exitDialog.close],
  );

  const selectOptionByIndex = useCallback(
    (index: number) => {
      const option = current?.options[index];
      if (!option || optionsLocked) return;
      selectOption(option.id);
    },
    [current, optionsLocked, selectOption],
  );

  const moveOptionFocus = useCallback(
    (offset: number) => {
      const next =
        focusedOption === undefined
          ? 0
          : Math.max(0, Math.min(lastOptionIndex, focusedOption + offset));
      setOptionFocus(next);
      setOptionFocusQuestion(currentQuestionIndex);
    },
    [focusedOption, lastOptionIndex, currentQuestionIndex],
  );

  const revealExplanation = useCallback(() => {
    if (!current) return;
    setRevealedQuestionIds((ids) => [...ids, current.questionId]);
  }, [current]);

  const cycleOptionFocus = useCallback(
    (offset: number) => {
      const count = lastOptionIndex + 1;
      const base = focusedOption ?? (offset > 0 ? -1 : 0);
      setOptionFocus((base + offset + count) % count);
      setOptionFocusQuestion(currentQuestionIndex);
    },
    [focusedOption, lastOptionIndex, currentQuestionIndex],
  );

  const shortcutInformation = useCallback(() => {
    if (shortcutsDisabled || !showInformationTab) return;
    toggleInfo();
  }, [shortcutsDisabled, showInformationTab, toggleInfo]);

  const shortcutNavigation = useCallback(() => {
    if (shortcutsDisabled) return;
    toggleNavigation();
  }, [shortcutsDisabled, toggleNavigation]);

  const shortcutFlag = useCallback(() => {
    if (shortcutsDisabled) return;
    toggleFlag();
  }, [shortcutsDisabled, toggleFlag]);

  const shortcutOption1 = useCallback(() => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(0);
  }, [shortcutsDisabled, selectOptionByIndex]);

  const shortcutOption2 = useCallback(() => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(1);
  }, [shortcutsDisabled, selectOptionByIndex]);

  const shortcutOption3 = useCallback(() => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(2);
  }, [shortcutsDisabled, selectOptionByIndex]);

  const shortcutOption4 = useCallback(() => {
    if (shortcutsDisabled) return;
    selectOptionByIndex(3);
  }, [shortcutsDisabled, selectOptionByIndex]);

  const shortcutArrowUp = useCallback(() => {
    if (shortcutsDisabled) return;
    if (gridNavigationEnabled)
      return selectQuestion(currentQuestionIndex - GRID_ROW_SIZE);
    if (!optionNavigationEnabled) return;
    moveOptionFocus(-1);
  }, [
    shortcutsDisabled,
    gridNavigationEnabled,
    selectQuestion,
    currentQuestionIndex,
    optionNavigationEnabled,
    moveOptionFocus,
  ]);

  const shortcutArrowDown = useCallback(() => {
    if (shortcutsDisabled) return;
    if (gridNavigationEnabled)
      return selectQuestion(currentQuestionIndex + GRID_ROW_SIZE);
    if (!optionNavigationEnabled) return;
    moveOptionFocus(1);
  }, [
    shortcutsDisabled,
    gridNavigationEnabled,
    selectQuestion,
    currentQuestionIndex,
    optionNavigationEnabled,
    moveOptionFocus,
  ]);

  const shortcutArrowLeft = useCallback(() => {
    if (shortcutsDisabled) return;
    previousQuestion();
  }, [shortcutsDisabled, previousQuestion]);

  const shortcutArrowRight = useCallback(() => {
    if (shortcutsDisabled) return;
    nextQuestion();
  }, [shortcutsDisabled, nextQuestion]);

  const shortcutTab = useCallback(() => {
    if (shortcutsDisabled || !optionNavigationEnabled) return;
    cycleOptionFocus(1);
  }, [shortcutsDisabled, optionNavigationEnabled, cycleOptionFocus]);

  const shortcutShiftTab = useCallback(() => {
    if (shortcutsDisabled || !optionNavigationEnabled) return;
    cycleOptionFocus(-1);
  }, [shortcutsDisabled, optionNavigationEnabled, cycleOptionFocus]);

  const shortcutEnter = useCallback(() => {
    if (shortcutsDisabled || !optionNavigationEnabled) return;
    if (focusedOption === undefined) return;
    selectOptionByIndex(focusedOption);
  }, [
    shortcutsDisabled,
    optionNavigationEnabled,
    focusedOption,
    selectOptionByIndex,
  ]);

  const shortcuts = useMemo(
    () => ({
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
    }),
    [
      shortcutInformation,
      shortcutNavigation,
      shortcutFlag,
      shortcutOption1,
      shortcutOption2,
      shortcutOption3,
      shortcutOption4,
      shortcutArrowUp,
      shortcutArrowDown,
      shortcutArrowLeft,
      shortcutArrowRight,
      shortcutEnter,
      shortcutTab,
      shortcutShiftTab,
    ],
  );

  const navigationItems = useMemo(
    () =>
      questions.map((item) => ({
        id: item.questionId,
        flagged: item.flagged,
        status: !item.selectedOptionId
          ? ("unanswered" as const)
          : !showAnswerResult
            ? ("answered" as const)
            : item.selectedOptionId === item.correctOptionId
              ? ("correct" as const)
              : ("wrong" as const),
      })),
    [questions, showAnswerResult],
  );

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
