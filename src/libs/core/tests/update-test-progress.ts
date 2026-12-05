import { getExamDeadline } from "./get-exam-deadline.ts";
import type { Test } from "../../schemas/tests/test.ts";

export const updateTestProgress = (
  test: Test,
  changes: Pick<Partial<Test>, "questions" | "currentQuestionIndex" | "status">,
  studyStartedAt: number,
  now: number,
): Test => {
  if (test.status === "finished") return test;
  const examDeadline = test.mode === "exam" ? getExamDeadline(test) : undefined;
  const finishing = changes.status === "finished";
  if (examDeadline !== undefined && now >= examDeadline && !finishing) {
    return test;
  }

  const startedAtEpochMs =
    test.startedAtEpochMs ??
    (examDeadline === undefined ? studyStartedAt : test.createdAtEpochMs);
  const finishedAtEpochMs =
    examDeadline === undefined ? now : Math.min(now, examDeadline);
  const timeSpentInMs =
    examDeadline === undefined
      ? test.timeSpentInMs + Math.max(0, now - studyStartedAt)
      : Math.max(0, finishedAtEpochMs - startedAtEpochMs);

  return {
    ...test,
    ...changes,
    status: finishing ? "finished" : "started",
    startedAtEpochMs,
    finishedAtEpochMs: finishing ? finishedAtEpochMs : null,
    timeSpentInMs,
  };
};
