import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  formatEpochAsDate,
  formatMillisecondsAsClock,
} from "../../../base/format-values";
import { cn } from "../../utils/cn";
import { Markdown } from "../base/markdown";
import { QuestionExplanation } from "../base/question-explanation";
import { CheckIcon } from "../icons/check-icon";
import { ChevronLeftIcon } from "../icons/chevron-left-icon";
import { CloseIcon } from "../icons/close-icon";
import { ExternalLinkIcon } from "../icons/external-link-icon";
import { FlagIcon } from "../icons/flag-icon";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";
import type { Annex } from "../../types/annex";

const ScoreCircle: FC<{ score: number; passed: boolean }> = ({
  score,
  passed,
}) => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative size-28 flex-none">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="size-full -rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-current opacity-20"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className="stroke-current"
        />
      </svg>
      <span
        className={cn(
          "absolute inset-0 grid place-items-center text-2xl font-bold",
          passed ? "text-success" : "text-danger",
        )}
      >
        {score}%
      </span>
    </div>
  );
};

const AnswerBox: FC<{
  kind: "correct" | "wrong" | "other";
  text: string;
  label?: string;
  single: boolean;
}> = ({ kind, text, label, single }) => (
  <div
    className={cn(
      "flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2",
      "text-sm leading-5 sm:min-h-12",
      single ? "border bg-paper" : "border-2",
      kind === "correct" && "border-success",
      kind === "wrong" && "border-danger",
      kind === "other" && "border-ink/20 text-muted",
      !single && kind === "correct" && "bg-success-soft",
      !single && kind === "wrong" && "bg-danger-soft",
    )}
  >
    <span
      className={cn(
        "grid size-4.5 shrink-0 place-items-center",
        single && "rounded-full text-white",
        kind === "correct" && (single ? "bg-success" : "text-success"),
        kind === "wrong" && (single ? "bg-danger" : "text-danger"),
        kind === "other" && "border-2 border-ink/40",
      )}
    >
      {kind === "correct" && <CheckIcon size={single ? 11 : 18} />}
      {kind === "wrong" && <CloseIcon size={single ? 10 : 18} />}
    </span>
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3",
        "gap-y-0.5 sm:flex-nowrap",
      )}
    >
      <span className={cn("wrap-anywhere", kind !== "other" && "font-medium")}>
        {text}
      </span>
      {label && <span className="shrink-0 text-xs text-muted">{label}</span>}
    </div>
  </div>
);

type View = "statistics" | "all" | "wrong" | "correct" | "flagged";

const VIEWS: { value: View; label: string }[] = [
  { value: "all", label: "All" },
  { value: "wrong", label: "Wrong" },
  { value: "correct", label: "Correct" },
  { value: "flagged", label: "Flagged" },
  { value: "statistics", label: "Chapters" },
];

const ACTIVE_CLASS_NAMES: Record<View, string> = {
  all: "bg-ink text-canvas",
  wrong: "bg-danger text-white",
  correct: "bg-success text-white",
  flagged: "bg-brand text-white",
  statistics: "bg-ink text-canvas",
};

type ReviewedQuestion = {
  questionId: string;
  templateId: string;
  question: string;
  explanation: string;
  annexes: Annex[];
  selectedOptionId?: string;
  correctOptionId: string;
  flagged?: boolean;
  options: { id: string; text: string }[];
};

const isCorrect = (question: ReviewedQuestion) =>
  question.selectedOptionId === question.correctOptionId;

export const TestReviewer: FC<{
  test: {
    finishedAtEpochMs: number | null;
    timeSpentInMs: number;
    questions: ReviewedQuestion[];
  };
  result: {
    correctAnswers: number;
    score: number;
    passed: boolean;
  };
  chapters?: { id: string; text: string }[];
  questionLearningObjectives?: Record<string, string[]>;
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
  visibleIndexes?: number[];
  showExplanations?: boolean;
  showAllOptions?: boolean;
  questionLink: (index: number) => LinkProps;
}> = ({
  test,
  result,
  chapters,
  questionLearningObjectives,
  onAnnexClick,
  visibleIndexes,
  showExplanations = true,
  showAllOptions = false,
  questionLink,
}) => {
  const { correctAnswers, score, passed } = result;
  const [view, setView] = useState<View>("all");
  const wrongAnswers = test.questions.length - correctAnswers;
  const counts: Record<View, number> = {
    statistics: 0,
    all: test.questions.length,
    wrong: wrongAnswers,
    correct: correctAnswers,
    flagged: test.questions.filter(({ flagged }) => flagged).length,
  };
  const [openChapterId, setOpenChapterId] = useState<string>();
  const getChapterQuestions = (chapterId: string) =>
    test.questions.filter((question) =>
      (questionLearningObjectives?.[question.templateId] ?? []).some(
        (id) => id === chapterId || id.startsWith(`${chapterId}.`),
      ),
    );
  const statistics = (chapters ?? [])
    .map((chapter) => {
      const inChapter = getChapterQuestions(chapter.id);
      return {
        ...chapter,
        total: inChapter.length,
        correct: inChapter.filter(isCorrect).length,
      };
    })
    .filter((chapter) => chapter.total > 0);
  const openChapter = statistics.find((item) => item.id === openChapterId);
  const chapterQuestions = openChapter
    ? getChapterQuestions(openChapter.id)
    : [];
  const indexes = visibleIndexes ?? test.questions.map((_, i) => i);
  const visibleViews = VIEWS.filter(
    (item) => item.value !== "statistics" || statistics.length > 0,
  );

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-col",
        !visibleIndexes && "px-4 sm:px-8",
      )}
    >
      {!visibleIndexes && (
        <>
          <div
            className={cn(
              "mt-4 flex items-center gap-3 rounded-xl border border-rule",
              "bg-paper p-3 sm:gap-5 sm:p-5",
            )}
          >
            <ScoreCircle score={score} passed={passed} />
            <div className="flex min-w-0 flex-col gap-1">
              <h1
                className={cn(
                  "m-0 text-3xl font-bold",
                  passed ? "text-success" : "text-danger",
                )}
              >
                {passed ? "Passed" : "Failed"}
              </h1>
              <span className="text-base font-semibold">
                {correctAnswers} of {test.questions.length} correct
              </span>
              <span className="text-xs text-muted">
                {formatEpochAsDate(test.finishedAtEpochMs ?? 0)} ·{" "}
                {formatMillisecondsAsClock(test.timeSpentInMs)}
              </span>
            </div>
          </div>
          <div className="sticky -top-px z-10 pt-[calc(0.5rem+1px)] pb-2">
            <div
              className={cn(
                "grid grid-flow-col auto-cols-fr gap-1 rounded-xl border border-rule",
                "bg-paper",
                "p-1",
              )}
            >
              {visibleViews.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={view === item.value}
                  onClick={() => {
                    setView(item.value);
                    setOpenChapterId(undefined);
                  }}
                  className={cn(
                    "flex h-10 min-w-0 cursor-pointer flex-col items-center",
                    "justify-center rounded-lg border-0 text-xs leading-tight",
                    "font-semibold",
                    view === item.value
                      ? ACTIVE_CLASS_NAMES[item.value]
                      : "bg-transparent text-muted hover:text-ink",
                  )}
                >
                  <span>{item.label}</span>
                  {item.value !== "statistics" && (
                    <span className="text-sm tabular-nums">
                      {counts[item.value]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <div
        className={cn(
          "flex flex-col gap-2 sm:gap-4",
          !visibleIndexes && "py-4",
        )}
      >
        {view === "statistics" && !openChapter && (
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {statistics.map((chapter) => (
              <li key={chapter.id}>
                <button
                  type="button"
                  onClick={() => setOpenChapterId(chapter.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-2 rounded-lg",
                    "border",
                    "border-rule bg-paper p-3 text-left text-ink",
                    "hover:border-accent",
                  )}
                >
                  <div
                    className={cn(
                      "flex items-baseline justify-between gap-3 text-sm",
                    )}
                  >
                    <span className="min-w-0 font-medium">{chapter.text}</span>
                    <span className="flex-none text-xs text-muted tabular-nums">
                      {chapter.correct}/{chapter.total}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "flex h-2 overflow-hidden rounded-full bg-danger",
                    )}
                  >
                    <div
                      className="bg-success"
                      style={{
                        width: `${(chapter.correct / chapter.total) * 100}%`,
                      }}
                    />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
        {openChapter && (
          <button
            type="button"
            onClick={() => setOpenChapterId(undefined)}
            className={cn(
              "flex w-full cursor-pointer items-center gap-2 border-0",
              "bg-transparent p-0 text-left text-sm font-semibold text-ink",
            )}
          >
            <ChevronLeftIcon size={18} className="flex-none" />
            <span className="min-w-0 flex-1">{openChapter.text}</span>
            <span className="flex-none text-xs text-muted tabular-nums">
              {openChapter.correct}/{openChapter.total}
            </span>
          </button>
        )}
        {view !== "statistics" && counts[view] === 0 && (
          <p className="m-0 text-sm text-muted">
            {view === "flagged"
              ? "No flagged questions."
              : "No questions to show."}
          </p>
        )}
        {(view !== "statistics" || openChapter) &&
          indexes.map((index) => {
            const question = test.questions[index];
            const correct = isCorrect(question);
            if (openChapter && !chapterQuestions.includes(question)) {
              return null;
            }
            if (view === "wrong" && correct) return null;
            if (view === "correct" && !correct) return null;
            if (view === "flagged" && !question.flagged) return null;
            const answered = !!question.selectedOptionId;
            const correctOption = question.options.find(
              (option) => option.id === question.correctOptionId,
            );
            const selectedOption = question.options.find(
              (option) => option.id === question.selectedOptionId,
            );
            const options = showAllOptions
              ? question.options
              : [correctOption, correct ? undefined : selectedOption].filter(
                  (option) => option !== undefined,
                );
            return (
              <section
                key={question.questionId}
                data-question-index={index}
                className={cn(
                  "flex flex-col gap-3 rounded-lg border border-rule bg-paper",
                  "p-3 sm:gap-4 sm:p-4",
                  !showAllOptions && "border-l-4",
                  !showAllOptions &&
                    (correct ? "border-l-success" : "border-l-danger"),
                )}
              >
                <div className="flex items-center gap-2 max-[360px]:gap-1.5">
                  <h2 className="m-0 text-sm font-bold tabular-nums">
                    Question {index + 1}
                  </h2>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      !answered && "text-muted",
                      correct && "text-success",
                      answered && !correct && "text-danger",
                    )}
                  >
                    {correct
                      ? "Correct"
                      : answered
                        ? "Incorrect"
                        : "Unanswered"}
                  </span>
                  {question.flagged && (
                    <span
                      aria-label="Flagged"
                      role="img"
                      className="text-accent"
                    >
                      <FlagIcon size={15} />
                    </span>
                  )}
                  <Link
                    {...questionLink(index)}
                    target="_blank"
                    aria-label={`Open question ${index + 1} in a new page`}
                    className={cn(
                      "ml-auto inline-flex items-center gap-1 font-mono",
                      "text-xs text-accent no-underline hover:underline",
                    )}
                  >
                    {question.templateId}
                    <ExternalLinkIcon
                      size={12}
                      className="max-[360px]:hidden"
                    />
                  </Link>
                </div>
                <Markdown
                  question
                  className={cn(
                    "text-sm leading-5.5 text-ink! sm:text-[15px] sm:leading-6",
                    "[&_p]:my-2! [&_p:first-child]:mt-0! [&_p:last-child]:mb-0!",
                  )}
                  renderAnnexes
                  annexes={question.annexes}
                  onAnnexClick={onAnnexClick}
                >
                  {question.question}
                </Markdown>
                <div className="flex flex-col gap-2">
                  {options.map((option) => {
                    const isCorrectAnswer =
                      option.id === question.correctOptionId;
                    const selected = option.id === question.selectedOptionId;
                    const kind = isCorrectAnswer
                      ? "correct"
                      : selected
                        ? "wrong"
                        : "other";
                    const label = selected
                      ? "Your answer"
                      : isCorrectAnswer
                        ? "Correct answer"
                        : undefined;
                    return (
                      <AnswerBox
                        key={option.id}
                        single={showAllOptions}
                        kind={kind}
                        text={option.text}
                        label={label}
                      />
                    );
                  })}
                </div>
                {showExplanations && (
                  <div className="border-t border-rule pt-3 sm:pt-4">
                    {question.explanation && (
                      <h3 className="mt-0 mb-2 text-sm font-semibold">
                        Explanation
                      </h3>
                    )}
                    <QuestionExplanation
                      explanation={question.explanation}
                      annexes={question.annexes}
                      onAnnexClick={onAnnexClick}
                    />
                  </div>
                )}
              </section>
            );
          })}
      </div>
    </div>
  );
};
