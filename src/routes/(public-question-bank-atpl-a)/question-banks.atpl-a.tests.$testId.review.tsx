import { createFileRoute, Link, useMatch } from "@tanstack/react-router";
import { useLayoutEffect, useRef, useState } from "react";
import { z } from "zod/mini";
import {
  formatEpochAsDate,
  formatMillisecondsAsClock,
} from "../../libs/base/format-values";
import { ButtonIcon } from "../../libs/ui/components/base/button-icon";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { TestReviewer } from "../../libs/ui/components/elements/test-reviewer";
import { ChevronLeftIcon } from "../../libs/ui/components/icons/chevron-left-icon";
import { ChevronRightIcon } from "../../libs/ui/components/icons/chevron-right-icon";
import { GridIcon } from "../../libs/ui/components/icons/grid-icon";
import { InfoModeIcon } from "../../libs/ui/components/icons/info-mode-icon";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { cn } from "../../libs/ui/utils/cn";
import { useTestReview } from "../-ui/hooks/use-test-review";
import { getTestsPageData } from "./question-banks.atpl-a.tests.index";
import type { FC } from "react";
import type { QuestionNavigationItem } from "../../libs/ui/components/base/question-navigation";

const TestReviewPage: FC = () => {
  const params = Route.useParams();
  const { question: start = 1 } = Route.useSearch();
  const { breadcrumbs } = Route.useLoaderData();
  const { initialTestState } = Route.useRouteContext();
  const isSingle = !!useMatch({
    from: "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/review/question-viewer",
    shouldThrow: false,
  });
  const { reviewer, annexDialog } = useTestReview(initialTestState);
  const { questions, finishedAtEpochMs, timeSpentInMs } = reviewer.test;
  const { passed, score, correctAnswers } = reviewer.result;
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [panel, setPanel] = useState<"navigation" | "explanation" | "closed">();
  const [showExplanations, setShowExplanations] = useState(true);
  const [index, setIndex] = useState(questions[start - 1] ? start - 1 : 0);
  const [filter, setFilter] = useState("All");
  const content = useRef<HTMLDivElement>(null);
  const explanationPanel = useRef<HTMLDivElement>(null);
  const scrollIndex = useRef<number | undefined>(undefined);
  const previousList = useRef({ filter, showExplanations });
  const scrollTop = useRef(0);

  const items: QuestionNavigationItem[] = questions.map((q, i) => ({
    id: q.questionId,
    number: i + 1,
    flagged: q.flagged,
    status: !q.selectedOptionId
      ? "unanswered"
      : q.selectedOptionId === q.correctOptionId
        ? "correct"
        : "wrong",
  }));
  const filters = [
    { label: "All", indexes: items.map((_, i) => i) },
    {
      label: "Wrong",
      indexes: items.flatMap((q, i) => (q.status !== "correct" ? [i] : [])),
    },
    {
      label: "Correct",
      indexes: items.flatMap((q, i) => (q.status === "correct" ? [i] : [])),
    },
    {
      label: "Flagged",
      indexes: items.flatMap((q, i) => (q.flagged ? [i] : [])),
    },
  ];
  const indexes = filters.find((f) => f.label === filter)?.indexes ?? [];
  const wrongAnswers = items.filter((item) => item.status === "wrong").length;
  const unanswered = questions.length - correctAnswers - wrongAnswers;
  const position = indexes.indexOf(index);
  const question = questions[index];
  const defaultPanel = isSingle ? "explanation" : "navigation";
  const activePanel = panel ?? (isDesktop ? defaultPanel : "closed");
  const isGridOpen = activePanel === "navigation";
  const isExplanationOpen = isSingle
    ? activePanel === "explanation"
    : showExplanations;
  const toggleGrid = () => setPanel(isGridOpen ? "closed" : "navigation");
  const toggleExplanation = () => {
    if (isSingle) {
      setPanel(isExplanationOpen ? "closed" : "explanation");
    } else {
      setShowExplanations(!showExplanations);
    }
  };
  const selectQuestion = (next: number) => {
    const nextIndex = indexes[next];
    if (nextIndex === undefined) return;
    setIndex(nextIndex);
    if (!isDesktop) setPanel("closed");
  };

  const filterButtons = filters.map(({ label, indexes: matches }) => (
    <button
      key={label}
      type="button"
      aria-pressed={filter === label}
      disabled={!matches.length}
      className={cn(
        "flex h-8 cursor-pointer items-center justify-center gap-1.5",
        "rounded-md border-0 px-2 text-xs font-semibold",
        "max-md:h-10 max-md:flex-1 max-sm:px-1",
        "max-[380px]:flex-col max-[380px]:gap-0",
        "disabled:cursor-default disabled:opacity-50",
        filter === label
          ? "bg-accent-soft text-accent"
          : "bg-transparent text-muted enabled:hover:text-ink",
      )}
      onClick={() => {
        setFilter(label);
        if (!matches.includes(index)) setIndex(matches[0]);
        setPanel("navigation");
      }}
    >
      {label} <span className="tabular-nums">{matches.length}</span>
    </button>
  ));
  const explanation = question && (
    <QuestionExplanation
      explanation={question.explanation}
      annexes={question.annexes}
      onAnnexClick={reviewer.onAnnexClick}
    />
  );

  useLayoutEffect(() => {
    const node = content.current;
    if (!node) return;
    const sameList =
      previousList.current.filter === filter &&
      previousList.current.showExplanations === showExplanations;
    previousList.current = { filter, showExplanations };
    const fromScroll = scrollIndex.current === index;
    scrollIndex.current = undefined;
    if (fromScroll && sameList && !isSingle) return;
    if (isSingle) {
      explanationPanel.current?.closest(".overflow-y-auto")?.scrollTo(0, 0);
    }
    const card = node.querySelector(`[data-question-index="${index}"]`);
    (card ?? node).scrollIntoView({ block: "start" });
    scrollTop.current = node.closest(".overflow-y-auto")?.scrollTop ?? 0;
  }, [isSingle, index, filter, showExplanations]);

  useKeyboardShortcuts({
    arrowleft: !annexDialog.isOpen && (() => selectQuestion(position - 1)),
    arrowright: !annexDialog.isOpen && (() => selectQuestion(position + 1)),
    n: !annexDialog.isOpen && toggleGrid,
    e: !annexDialog.isOpen && toggleExplanation,
    i: !annexDialog.isOpen && toggleExplanation,
    escape: !annexDialog.isOpen && (() => setPanel("closed")),
  });

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        className="max-md:hidden"
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <h1 className="sr-only">{initialTestState.title} review</h1>
      <div
        className={cn(
          "h-12 flex-none border-b border-rule bg-paper px-2",
          "md:h-10 lg:px-4",
        )}
      >
        <div
          className={cn(
            "relative mx-auto flex h-full max-w-6xl items-center gap-1 md:gap-2",
          )}
        >
          <Link
            to="/question-banks/atpl-a/tests"
            aria-label="Back to tests"
            className={cn(
              "grid h-10 w-6 shrink-0 place-items-center text-ink",
              "hover:text-accent md:hidden",
            )}
          >
            <ChevronLeftIcon size={18} />
          </Link>
          <nav
            aria-label="Review mode"
            className="flex shrink-0 rounded-lg border border-rule bg-canvas p-0.5"
          >
            {[
              {
                label: "List",
                to: "/question-banks/atpl-a/tests/$testId/review",
              },
              {
                label: "Single",
                to: "/question-banks/atpl-a/tests/$testId/review/question-viewer",
              },
            ].map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                params={params}
                search={{ question: index + 1 }}
                resetScroll={false}
                onClick={() => setPanel(undefined)}
                activeOptions={{ exact: true, includeSearch: false }}
                activeProps={{ className: "bg-ink text-canvas" }}
                inactiveProps={{ className: "text-muted hover:text-ink" }}
                className={cn(
                  "grid h-8 min-w-12 place-items-center rounded-md px-1",
                  "text-xs font-semibold no-underline sm:min-w-16 md:h-6",
                  "max-[360px]:min-w-10",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center md:flex">{filterButtons}</div>
          <div
            className={cn(
              "mx-auto flex items-center max-md:[&_svg]:size-5",
              "min-[360px]:max-md:[&_button]:w-9",
              "xl:absolute xl:left-1/2 xl:-translate-x-1/2",
            )}
          >
            <ButtonIcon
              className="disabled:opacity-30 max-md:h-10"
              label="Previous question"
              disabled={position <= 0}
              onClick={() => selectQuestion(position - 1)}
            >
              <ChevronLeftIcon />
            </ButtonIcon>
            <span
              className={cn(
                "min-w-11 text-center font-mono text-xs font-semibold tabular-nums",
                "max-[360px]:text-[11px]",
              )}
              aria-live="polite"
            >
              {position + 1}/{indexes.length}
            </span>
            <ButtonIcon
              className="disabled:opacity-30 max-md:h-10"
              label="Next question"
              disabled={position >= indexes.length - 1}
              onClick={() => selectQuestion(position + 1)}
            >
              <ChevronRightIcon />
            </ButtonIcon>
          </div>
          <div
            className={cn(
              "flex items-center md:gap-1 xl:ml-auto",
              "max-md:[&_button]:h-9 max-md:[&_svg]:size-5",
              "min-[360px]:max-md:[&_button]:w-9",
            )}
          >
            <span
              className={cn(
                "mr-2 hidden text-sm font-bold tabular-nums lg:block",
                isGridOpen && "lg:invisible",
                passed ? "text-success" : "text-danger",
              )}
            >
              {score}%
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "mr-1 hidden h-5 w-px bg-rule lg:block",
                isGridOpen && "lg:invisible",
              )}
            />
            <ButtonIcon
              label="Explanation"
              title="Explanation (E)"
              aria-keyshortcuts="E I"
              aria-pressed={isExplanationOpen}
              onClick={toggleExplanation}
              className={cn(
                isExplanationOpen &&
                  "[&_rect]:fill-accent [&_rect]:stroke-accent [&_path]:stroke-white",
              )}
            >
              <InfoModeIcon />
            </ButtonIcon>
            <ButtonIcon
              label="Question grid"
              title="Question grid (N)"
              aria-keyshortcuts="N"
              aria-pressed={isGridOpen}
              onClick={toggleGrid}
              className={cn(
                isGridOpen && "[&_rect]:fill-accent [&_rect]:stroke-accent",
                filter !== "All" &&
                  cn(
                    "relative max-md:after:absolute max-md:after:top-1",
                    "max-md:after:right-1 max-md:after:size-1.5",
                    "max-md:after:rounded-full max-md:after:bg-accent",
                  ),
              )}
            >
              <GridIcon />
            </ButtonIcon>
          </div>
        </div>
      </div>
      <main
        className="min-h-0 flex-1"
        onScrollCapture={(event) => {
          const scroller = event.target;
          if (
            isSingle ||
            !(scroller instanceof HTMLElement) ||
            !scroller.contains(content.current)
          ) {
            return;
          }
          if (Math.abs(scroller.scrollTop - scrollTop.current) < 1) return;
          scrollTop.current = scroller.scrollTop;
          const top = scroller.getBoundingClientRect().top + 40;
          const cards = scroller.querySelectorAll<HTMLElement>(
            "[data-question-index]",
          );
          const atBottom =
            scroller.scrollTop + scroller.clientHeight >=
            scroller.scrollHeight - 1;
          const current = atBottom
            ? cards[cards.length - 1]
            : Array.from(cards).find(
                (card) => card.getBoundingClientRect().bottom > top,
              );
          const next = Number(current?.dataset.questionIndex);
          if (!Number.isInteger(next) || index === next) return;
          scrollIndex.current = next;
          setIndex(next);
        }}
      >
        <QuestionViewerBody
          framed
          currentTab={activePanel === "closed" ? undefined : activePanel}
          onTabChange={() => setPanel("closed")}
        >
          <QuestionViewerBody.Main>
            <div
              ref={content}
              className={cn(
                "scroll-mt-2 lg:scroll-mt-4",
                "[&_section]:scroll-mt-2 lg:[&_section]:scroll-mt-4",
              )}
            >
              <TestReviewer
                {...reviewer}
                visibleIndexes={isSingle && question ? [index] : indexes}
                showAllOptions={isSingle}
                showExplanations={!isSingle && showExplanations}
                questionLink={(i) => ({
                  to: "/question-banks/atpl-a/questions/$question",
                  params: { question: questions[i].templateId },
                  search: {
                    seed: questions[i].seed,
                    variant: questions[i].variant,
                  },
                })}
              />
            </div>
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="explanation" title="Explanation">
            <div ref={explanationPanel} className="min-w-0">
              {explanation}
            </div>
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside
            tab="navigation"
            title="Test results"
            compact
          >
            <div className="flex items-center gap-3">
              <strong
                className={cn(
                  "text-3xl leading-none font-bold tabular-nums",
                  passed ? "text-success" : "text-danger",
                )}
              >
                {score}%
              </strong>
              <div>
                <div className="text-sm font-semibold">
                  {passed ? "Passed" : "Failed"} · {correctAnswers} of{" "}
                  {questions.length} correct
                </div>
                <div className="text-xs text-muted">
                  {formatEpochAsDate(finishedAtEpochMs ?? 0)} ·{" "}
                  {formatMillisecondsAsClock(timeSpentInMs)}
                </div>
              </div>
            </div>
            <div className="flex h-1.5 shrink-0 overflow-hidden rounded-full bg-rule">
              <span
                className="bg-success"
                style={{
                  width: `${(correctAnswers / questions.length) * 100}%`,
                }}
              />
              <span
                className="bg-danger"
                style={{ width: `${(wrongAnswers / questions.length) * 100}%` }}
              />
            </div>
            <div className="flex gap-1 md:hidden">{filterButtons}</div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-sm font-semibold">
                Questions
                {filter !== "All" && (
                  <span className="ml-1.5 font-normal text-muted">
                    {indexes.length} of {questions.length}
                  </span>
                )}
              </h3>
              {!!unanswered && (filter === "Wrong" || filter === "All") && (
                <span className="text-xs text-muted">
                  {unanswered} unanswered
                </span>
              )}
            </div>
            <QuestionNavigation
              review
              items={indexes.map((i) => items[i])}
              currentIndex={position}
              onSelect={selectQuestion}
            />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </main>
      <Modal open={annexDialog.isOpen} onClose={annexDialog.close}>
        <QuestionAnnexViewer
          {...annexDialog.viewer}
          onClose={annexDialog.close}
        />
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/review",
)({
  component: TestReviewPage,
  validateSearch: z.object({ question: z.optional(z.int()) }),
  loader: async ({ params }) => {
    const { breadcrumbs } = await getTestsPageData();
    return {
      breadcrumbs: [...breadcrumbs, { label: params.testId, mono: true }],
    };
  },
  head: () => ({ meta: [{ title: "Test review · Chair Flight" }] }),
});
