import { useRef, useSyncExternalStore } from "react";
import { getExamDeadline } from "../../libs/core/tests/get-exam-deadline";
import { getTestScore } from "../../libs/core/tests/get-test-score";
import { updateTestProgress } from "../../libs/core/tests/update-test-progress";
import { recordAnalyticsEvent } from "../-server-functions/record-analytics-event";
import type { Test } from "../../libs/schemas/tests/test";

export const useTestSession = (
  test: Test,
  persistTest: (test: Test) => void,
) => {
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

  return {
    secondsRemaining,
    goToQuestion,
    selectOption,
    toggleFlag,
    finishTest,
  };
};
