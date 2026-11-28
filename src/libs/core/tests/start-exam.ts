import type { Test } from "./test.ts";

export const startExam = (test: Test): Test => {
  if (test.mode !== "exam" || test.status !== "created") return test;

  return {
    ...test,
    status: "started",
    startedAtEpochMs: test.startedAtEpochMs ?? Date.now(),
  };
};
