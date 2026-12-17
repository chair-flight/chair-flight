import {
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
} from "react";
import { useKeyboardShortcuts } from "../../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../../libs/ui/hooks/use-media-query";
import type { Test } from "../../../libs/schemas/tests/test";
import type { Annex } from "../../../libs/ui/types/annex";

export type ExamConfig = {
  advanceQuestionOnAnswer: boolean;
  saveTest: (test: Test) => void;
  finishTest: (test: Test) => void;
};

const LOW_TIME_SECONDS = 5 * 60;
const GRID_ROW_SIZE = 10;

export const useTestExamSession = (initialTest: Test, config: ExamConfig) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [test, setTest] = useState(() => {
    const isNotStarted = initialTest.status === "created";
    const now = Date.now();
    return {
      ...initialTest,
      status: isNotStarted ? "started" : initialTest.status,
      startedAtEpochMs: isNotStarted ? now : initialTest.startedAtEpochMs,
      annexId: null as string | null,
      currentTab: undefined as "navigation" | undefined,
      focusedOptionIndex: undefined as number | undefined,
      isEarlyFinishOpen: false,
    };
  });

  const nowEpochMs = useSyncExternalStore(
    (notify) => {
      const interval = window.setInterval(notify, 1000);
      return () => window.clearInterval(interval);
    },
    () => Math.ceil(Date.now() / 1000) * 1000,
    () => test.startedAtEpochMs,
  );

  const startedAtEpochMs = test.startedAtEpochMs;
  const isStarted = startedAtEpochMs !== null && nowEpochMs !== null;
  const timeUsedInMs = isStarted ? nowEpochMs - startedAtEpochMs : 0;
  const timeLeftInMs = (test.timeLimitInMs ?? 0) - timeUsedInMs;
  const secondsLeft = Math.max(0, Math.ceil(timeLeftInMs / 1000));
  const hasTimeLimit = test.timeLimitInMs !== null;
  const isTimeElapsed = hasTimeLimit && secondsLeft === 0;
  const currentIndex = test.currentQuestionIndex;
  const question = test.questions[currentIndex];
  const annex = question.annexes.find((a) => a.id === test.annexId);
  const isNavigationOpen = test.currentTab === "navigation";
  const unansweredCount = test.questions.filter(
    (q) => !q.selectedOptionId,
  ).length;
  const isComplete = unansweredCount === 0;
  const questionNoun = unansweredCount === 1 ? "question" : "questions";

  const openNavigation = (isOpen: boolean) =>
    setTest((t) => ({
      ...t,
      currentTab: isOpen ? "navigation" : undefined,
    }));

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
      if (isTimeElapsed || !option) return t;
      const lastIndex = t.questions.length - 1;
      const nextIndex = Math.min(lastIndex, t.currentQuestionIndex + 1);
      return {
        ...t,
        currentQuestionIndex: config.advanceQuestionOnAnswer
          ? nextIndex
          : t.currentQuestionIndex,
        questions: t.questions.with(t.currentQuestionIndex, {
          ...current,
          selectedOptionId: option.id,
        }),
      };
    });
  };

  const toggleFlag = () => {
    if (isTimeElapsed) return;
    setTest((t) => ({
      ...t,
      questions: t.questions.with(t.currentQuestionIndex, {
        ...t.questions[t.currentQuestionIndex],
        isFlagged: !t.questions[t.currentQuestionIndex].isFlagged,
      }),
    }));
  };

  const cycleOptionFocus = (offset: 1 | -1): boolean => {
    const count = question.options.length;
    if (isNavigationOpen || isTimeElapsed || count === 0) return false;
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
    if (!isDesktop) openNavigation(false);
  };

  const exit = () => {
    const isSheetOpen = !isDesktop && isNavigationOpen;
    if (isSheetOpen) {
      openNavigation(false);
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
    n: () => openNavigation(!isNavigationOpen),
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
      isOpen: annex !== undefined && !isTimeElapsed,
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
      disabled: isTimeElapsed,
      flagButton: { active: question.isFlagged, onClick: toggleFlag },
      flagged: question.isFlagged,
      focusedOptionIndex: test.focusedOptionIndex,
      options: question.options,
      question: question.question,
      selectedOptionId: question.selectedOptionId,
      onAnnexClick: (clicked: Annex) => openAnnex(clicked.id),
      onOptionClick: (optionId: string) =>
        answerQuestion(question.options.findIndex((o) => o.id === optionId)),
    },
    header: {
      exitButton: { emphasize: isComplete, onClick: exit },
      questionNavigation: {
        currentIndex,
        open: isNavigationOpen,
        total: test.questions.length,
        onNext: () => goToQuestion(currentIndex + 1),
        onPrevious: () => goToQuestion(currentIndex - 1),
        onToggle: () => openNavigation(!isNavigationOpen),
      },
      timer: hasTimeLimit
        ? {
            hours: Math.floor(secondsLeft / 3600),
            minutes: Math.floor((secondsLeft % 3600) / 60),
            seconds: secondsLeft % 60,
            warning: secondsLeft <= LOW_TIME_SECONDS,
          }
        : undefined,
    },
    navigation: {
      currentIndex,
      items: test.questions.map((q, index) => ({
        id: String(index),
        flagged: q.isFlagged,
        status: q.selectedOptionId
          ? ("answered" as const)
          : ("unanswered" as const),
      })),
      onSelect: selectQuestion,
    },
    tabs: {
      currentTab: test.currentTab,
      onTabChange: () => openNavigation(false),
    },
    testCompletedModal: {
      isOpen: isTimeElapsed,
    },
    testEarlyFinishModal: {
      isComplete,
      isOpen: test.isEarlyFinishOpen && !isTimeElapsed,
      message: isComplete
        ? "You have answered all questions."
        : `Finishing this exam early will mark ${unansweredCount} unanswered ${questionNoun} as wrong.`,
      close: () => openEarlyFinish(false),
      selectQuestion: (index: number) => {
        goToQuestion(index);
        openNavigation(false);
        openEarlyFinish(false);
      },
    },
    finishTest,
  };
};
