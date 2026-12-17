import { useEffect, useEffectEvent, useState } from "react";
import { useKeyboardShortcuts } from "../../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../../libs/ui/hooks/use-media-query";
import type { Test } from "../../../libs/schemas/tests/test";
import type { Annex } from "../../../libs/ui/types/annex";

type StudyConfig = {
  saveTest: (test: Test) => void;
  finishTest: (test: Test) => void;
};

type Tab = "info" | "navigation";

const GRID_ROW_SIZE = 10;

export const useTestStudySession = (initialTest: Test, config: StudyConfig) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [test, setTest] = useState(() => {
    const isNotStarted = initialTest.status === "created";
    const now = Date.now();
    return {
      ...initialTest,
      status: isNotStarted ? "started" : initialTest.status,
      startedAtEpochMs: isNotStarted ? now : initialTest.startedAtEpochMs,
      annexId: null as string | null,
      currentTab: undefined as Tab | undefined,
      focusedOptionIndex: undefined as number | undefined,
      isEarlyFinishOpen: false,
    };
  });

  const currentIndex = test.currentQuestionIndex;
  const question = test.questions[currentIndex];
  const annex = question.annexes.find((a) => a.id === test.annexId);
  const isAnswered = question.isResultRevealed;
  const isNavigationOpen = test.currentTab === "navigation";
  const unansweredCount = test.questions.filter(
    (q) => !q.selectedOptionId,
  ).length;
  const isComplete = unansweredCount === 0;
  const questionNoun = unansweredCount === 1 ? "question" : "questions";

  const toggleTab = (tab: Tab) => {
    setTest((t) => ({
      ...t,
      currentTab: t.currentTab === tab ? undefined : tab,
    }));
  };

  const closeTab = () => setTest((t) => ({ ...t, currentTab: undefined }));

  const openEarlyFinish = (isOpen: boolean) => {
    setTest((t) => ({ ...t, isEarlyFinishOpen: isOpen }));
  };

  const openAnnex = (annexId: string | null) => {
    setTest((t) => ({ ...t, annexId }));
  };

  const goToQuestion = (index: number) => {
    setTest((t) => {
      const isMissing = !t.questions[index];
      if (isMissing) return t;
      return {
        ...t,
        annexId: null,
        currentQuestionIndex: index,
        focusedOptionIndex: undefined,
      };
    });
  };

  const answerQuestion = (optionIndex: number) => {
    setTest((t) => {
      const current = t.questions[t.currentQuestionIndex];
      const option = current.options[optionIndex];
      if (current.isResultRevealed || !option) return t;
      return {
        ...t,
        questions: t.questions.with(t.currentQuestionIndex, {
          ...current,
          isResultRevealed: true,
          selectedOptionId: option.id,
        }),
      };
    });
  };

  const toggleFlag = () => {
    setTest((t) => ({
      ...t,
      questions: t.questions.with(t.currentQuestionIndex, {
        ...t.questions[t.currentQuestionIndex],
        isFlagged: !t.questions[t.currentQuestionIndex].isFlagged,
      }),
    }));
  };

  const revealExplanation = () => {
    setTest((t) => ({
      ...t,
      questions: t.questions.with(t.currentQuestionIndex, {
        ...t.questions[t.currentQuestionIndex],
        isExplanationRevealed: true,
      }),
    }));
  };

  const onAnnexClick = (clicked: Annex) => openAnnex(clicked.id);

  const cycleOptionFocus = (offset: 1 | -1): boolean => {
    const count = question.options.length;
    if (isNavigationOpen || isAnswered || count === 0) return false;
    const base = test.focusedOptionIndex ?? (offset > 0 ? -1 : 0);
    const focusedOptionIndex = (base + offset + count) % count;
    setTest((t) => ({ ...t, focusedOptionIndex }));
    return true;
  };

  const selectFocusedOption = () => {
    const index = test.focusedOptionIndex;
    if (isNavigationOpen || index === undefined) return;
    answerQuestion(index);
  };

  const selectQuestion = (index: number) => {
    goToQuestion(index);
    if (!isDesktop) closeTab();
  };

  const exit = () => {
    const isSheetOpen = !isDesktop && test.currentTab !== undefined;
    if (isSheetOpen) {
      closeTab();
    } else {
      openEarlyFinish(true);
    }
  };

  const finishTest = () => {
    const finishedTest = {
      ...test,
      status: "finished" as const,
      finishedAtEpochMs: Date.now(),
    };
    setTest(finishedTest);
    config.saveTest(finishedTest);
    config.finishTest(finishedTest);
  };

  const tick = useEffectEvent(() => {
    const nextTest = { ...test, timeSpentInMs: test.timeSpentInMs + 1000 };
    setTest(nextTest);
    config.saveTest(nextTest);
  });

  useEffect(() => {
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useKeyboardShortcuts({
    i: () => toggleTab("info"),
    e: () => toggleTab("info"),
    n: () => toggleTab("navigation"),
    f: () => toggleFlag(),
    a: () => answerQuestion(0),
    b: () => answerQuestion(1),
    c: () => answerQuestion(2),
    d: () => answerQuestion(3),
    "1": () => answerQuestion(0),
    "2": () => answerQuestion(1),
    "3": () => answerQuestion(2),
    "4": () => answerQuestion(3),
    tab: () => cycleOptionFocus(1),
    "shift+tab": () => cycleOptionFocus(-1),
    arrowup: () => cycleOptionFocus(-1),
    arrowdown: () => cycleOptionFocus(1),
    arrowleft: () => goToQuestion(currentIndex - 1),
    arrowright: () => goToQuestion(currentIndex + 1),
    enter: () => selectFocusedOption(),
    " ": () => selectFocusedOption(),
    ...(isNavigationOpen
      ? {
          arrowup: () => goToQuestion(currentIndex - GRID_ROW_SIZE),
          arrowdown: () => goToQuestion(currentIndex + GRID_ROW_SIZE),
        }
      : undefined),
  });

  return {
    annexDialog: {
      isOpen: annex !== undefined,
      viewer: {
        annotations: annex?.annotations,
        editable: annex?.isEditable,
        height: annex?.height,
        href: annex?.href ?? "",
        width: annex?.width,
      },
      close: () => openAnnex(null),
    },
    currentQuestion: {
      annexes: question.annexes,
      correctOptionId: question.correctOptionId,
      disabled: isAnswered,
      explanationButton: {
        active: test.currentTab === "info",
        onClick: () => toggleTab("info"),
      },
      flagButton: { active: question.isFlagged, onClick: toggleFlag },
      flagged: question.isFlagged,
      focusedOptionIndex: test.focusedOptionIndex,
      options: question.options,
      question: question.question,
      selectedOptionId: question.selectedOptionId,
      showResult: isAnswered,
      title: question.templateId,
      onAnnexClick,
      onOptionClick: (optionId: string) =>
        answerQuestion(question.options.findIndex((o) => o.id === optionId)),
    },
    explanation: {
      annexes: question.annexes,
      explanation: question.explanation,
      obscured: isDesktop && !isAnswered && !question.isExplanationRevealed,
      onAnnexClick,
      onReveal: revealExplanation,
    },
    header: {
      exitButton: { emphasize: isComplete, onClick: exit },
      questionNavigation: {
        currentIndex,
        open: isNavigationOpen,
        total: test.questions.length,
        onNext: () => goToQuestion(currentIndex + 1),
        onPrevious: () => goToQuestion(currentIndex - 1),
        onToggle: () => toggleTab("navigation"),
      },
    },
    navigation: {
      currentIndex,
      items: test.questions.map((q, index) => ({
        id: String(index),
        flagged: q.isFlagged,
        status: !q.isResultRevealed
          ? ("unanswered" as const)
          : q.selectedOptionId === q.correctOptionId
            ? ("correct" as const)
            : ("wrong" as const),
      })),
      onSelect: selectQuestion,
    },
    tabs: {
      currentTab: test.currentTab,
      onTabChange: closeTab,
    },
    testEarlyFinishModal: {
      isComplete,
      isOpen: test.isEarlyFinishOpen,
      message: isComplete
        ? "You have answered all questions."
        : `Finishing this test early will mark ${unansweredCount} unanswered ${questionNoun} as wrong.`,
      close: () => openEarlyFinish(false),
      selectQuestion: (index: number) => {
        goToQuestion(index);
        closeTab();
        openEarlyFinish(false);
      },
    },
    finishTest,
  };
};
