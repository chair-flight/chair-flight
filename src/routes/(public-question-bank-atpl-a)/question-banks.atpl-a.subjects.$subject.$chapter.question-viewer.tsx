import { createFileRoute, getRouteApi, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod/mini";
import { getRandomId } from "../../libs/base/random";
import { createTestQuestion } from "../../libs/core/tests/create-test-question";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionLearningObjectivesTable } from "../../libs/ui/components/base/question-learning-objectives-table";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionVariantCards } from "../../libs/ui/components/base/question-variant-cards";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { StudySessionHeader } from "../../libs/ui/components/base/study-session-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { cn } from "../../libs/ui/utils/cn";
import { QuestionCommentsPanel } from "../-components/question-comments-panel";
import type { FC } from "react";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import type { Annex } from "../../libs/ui/types/annex";

const chapterRoute = getRouteApi(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/subjects/$subject/$chapter",
);

const AtplChapterQuestionViewerPage: FC = () => {
  const chapterData = chapterRoute.useLoaderData();
  const params = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const annexDisclose = useDisclose();
  const questions = chapterData.visibleQuestions.map((item) => item.question);
  const [currentTab, setCurrentTab] = useState<
    "info" | "navigation" | "comments"
  >();
  const [questionIndex, setQuestionIndex] = useState(() =>
    Math.max(
      questions.findIndex((question) => question.id === search.question),
      0,
    ),
  );
  const [seeds, setSeeds] = useState(() => questions.map(() => "K"));
  const [variants, setVariants] = useState(() =>
    chapterData.visibleQuestions.map((item) => item.variant),
  );
  const [answers, setAnswers] = useState<
    ({ optionId: string; correct: boolean } | undefined)[]
  >(() => questions.map(() => undefined));
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number>();
  const [shakes, setShakes] = useState(0);
  const [selectedAnnex, setSelectedAnnex] = useState<Annex>();
  const [annexEditable, setAnnexEditable] = useState(false);
  const [drawingsByAnnex, setDrawingsByAnnex] = useState<
    Record<string, Annotation[]>
  >({});

  const question = questions[questionIndex];
  const variant = variants[questionIndex] ?? 1;
  const variantCount = question.variants.length;
  const selectedOptionId = answers[questionIndex]?.optionId;
  const generatedQuestion = createTestQuestion({
    question,
    annexes: chapterData.annexes.filter((annex) =>
      question.annexIds.includes(annex.id),
    ),
    seed: seeds[questionIndex] ?? "K",
    forcedVariant: variant,
  });
  const optionCount = generatedQuestion.options.length;
  const isOptionNavigationEnabled =
    currentTab !== "navigation" && !selectedOptionId && optionCount > 0;

  const toggleTab = (tab: "info" | "navigation" | "comments"): void => {
    setCurrentTab(currentTab === tab ? undefined : tab);
  };

  const exit = (): void => {
    if (!isDesktop && currentTab) {
      setCurrentTab(undefined);
      return;
    }
    navigate({
      to: "/question-banks/atpl-a/subjects/$subject/$chapter",
      params,
      search: { q: search.q, tags: search.tags },
    });
  };

  const goToQuestion = (index: number): void => {
    if (index < 0 || index >= questions.length) return;
    setQuestionIndex(index);
    setFocusedOptionIndex(undefined);
    annexDisclose.close();
  };

  const selectQuestion = (index: number): void => {
    goToQuestion(index);
    if (!isDesktop) setCurrentTab(undefined);
  };

  const resetAnswer = (): void => {
    setShakes(shakes + 1);
    setAnswers(answers.with(questionIndex, undefined));
    setFocusedOptionIndex(undefined);
    if (!isDesktop) setCurrentTab(undefined);
  };

  const changeVariant = (nextVariant: number): void => {
    setVariants(variants.with(questionIndex, nextVariant));
    resetAnswer();
  };

  const shuffle = (nextVariant: number): void => {
    setSeeds(seeds.with(questionIndex, getRandomId()));
    setVariants(variants.with(questionIndex, nextVariant));
    setDrawingsByAnnex(
      Object.fromEntries(
        Object.entries(drawingsByAnnex).filter(
          ([key]) => !key.startsWith(`${question.id}|`),
        ),
      ),
    );
    resetAnswer();
  };

  const selectOption = (optionIndex: number): void => {
    const option = generatedQuestion.options[optionIndex];
    if (selectedOptionId || !option) return;
    setAnswers(
      answers.with(questionIndex, {
        optionId: option.id,
        correct: option.id === generatedQuestion.correctOptionId,
      }),
    );
  };

  const cycleOptionFocus = (offset: number): void => {
    if (!isOptionNavigationEnabled) return;
    const base = focusedOptionIndex ?? (offset > 0 ? -1 : 0);
    setFocusedOptionIndex((base + offset + optionCount) % optionCount);
  };

  const selectFocusedOption = (): void => {
    if (!isOptionNavigationEnabled || focusedOptionIndex === undefined) return;
    selectOption(focusedOptionIndex);
  };

  const onAnnexClick = (annex: Annex, editable: boolean): void => {
    setSelectedAnnex(annex);
    setAnnexEditable(editable);
    annexDisclose.open();
  };

  useKeyboardShortcuts({
    r: () => shuffle(1 + Math.floor(Math.random() * variantCount)),
    v: () => shuffle((variant % variantCount) + 1),
    i: () => toggleTab("info"),
    e: () => toggleTab("info"),
    n: () => toggleTab("navigation"),
    a: () => selectOption(0),
    b: () => selectOption(1),
    c: () => selectOption(2),
    d: () => selectOption(3),
    "1": () => selectOption(0),
    "2": () => selectOption(1),
    "3": () => selectOption(2),
    "4": () => selectOption(3),
    tab: () => cycleOptionFocus(1),
    "shift+tab": () => cycleOptionFocus(-1),
    arrowup: () => cycleOptionFocus(-1),
    arrowdown: () => cycleOptionFocus(1),
    arrowleft: () => goToQuestion(questionIndex - 1),
    arrowright: () => goToQuestion(questionIndex + 1),
    enter: selectFocusedOption,
    " ": selectFocusedOption,
    ...(currentTab === "navigation"
      ? {
          arrowup: () => goToQuestion(questionIndex - 10),
          arrowdown: () => goToQuestion(questionIndex + 10),
        }
      : undefined),
  });

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <StudySessionHeader
        breadcrumbs={["ATPL", chapterData.title ?? chapterData.id]}
        questionNavigation={{
          currentIndex: questionIndex,
          total: questions.length,
          open: currentTab === "navigation",
          onToggle: () => toggleTab("navigation"),
          onPrevious: () => goToQuestion(questionIndex - 1),
          onNext: () => goToQuestion(questionIndex + 1),
        }}
        exitButton={{ onClick: exit }}
      />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody
          currentTab={currentTab}
          shakes={shakes}
          onTabChange={setCurrentTab}
        >
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice
              title={question.id}
              explanationButton={{
                active: currentTab === "info",
                onClick: () => toggleTab("info"),
              }}
              commentsButton={{
                active: currentTab === "comments",
                onClick: () => toggleTab("comments"),
              }}
              shuffleButton={{
                count: shakes,
                onClick: () =>
                  shuffle(1 + Math.floor(Math.random() * variantCount)),
              }}
              question={generatedQuestion.question}
              options={generatedQuestion.options}
              annexes={generatedQuestion.annexes}
              selectedOptionId={selectedOptionId}
              focusedOptionIndex={focusedOptionIndex}
              correctOptionId={generatedQuestion.correctOptionId}
              showResult={Boolean(selectedOptionId)}
              disabled={Boolean(selectedOptionId)}
              onOptionClick={(optionId) =>
                selectOption(
                  generatedQuestion.options.findIndex((o) => o.id === optionId),
                )
              }
              onAnnexClick={onAnnexClick}
            />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation
              explanation={generatedQuestion.explanation}
              annexes={generatedQuestion.annexes}
              onAnnexClick={onAnnexClick}
            />
            <QuestionLearningObjectivesTable
              learningObjectives={[
                chapterData.id,
                ...question.learningObjectiveIds,
              ].map((id) => ({
                id,
                text: chapterData.learningObjectives.find(
                  (item) => item.id === id,
                )?.text,
              }))}
            />
            {variantCount > 1 && (
              <>
                <h3
                  className={cn(
                    "m-0 text-xs font-semibold tracking-wider text-muted",
                    "uppercase",
                  )}
                >
                  Variants
                </h3>
                <QuestionVariantCards
                  variants={question.variants.map((item, index) => ({
                    variant: index + 1,
                    question: item.question,
                    answer: item.options.find((o) => o.correct)?.text ?? "",
                  }))}
                  selectedVariant={variant}
                  onVariantChange={changeVariant}
                />
              </>
            )}
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="comments" title="Comments">
            <QuestionCommentsPanel
              key={question.id}
              questionBank="atpl-a"
              questionId={question.id}
            />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation
              items={questions.map((item, index) => ({
                id: item.id,
                status: !answers[index]
                  ? "unanswered"
                  : answers[index].correct
                    ? "correct"
                    : "wrong",
              }))}
              currentIndex={questionIndex}
              onSelect={selectQuestion}
            />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal open={annexDisclose.isOpen} onClose={annexDisclose.close}>
        <QuestionAnnexViewer
          href={selectedAnnex?.href ?? ""}
          width={selectedAnnex?.width}
          height={selectedAnnex?.height}
          editable={annexEditable}
          drawings={drawingsByAnnex[`${question.id}|${selectedAnnex?.id}`]}
          onDrawingsChange={(drawings) =>
            setDrawingsByAnnex({
              ...drawingsByAnnex,
              [`${question.id}|${selectedAnnex?.id}`]: drawings,
            })
          }
          onClose={annexDisclose.close}
        />
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/subjects/$subject/$chapter/question-viewer",
)({
  component: AtplChapterQuestionViewerPage,
  validateSearch: z.object({
    q: z.catch(z.optional(z.coerce.string()), undefined),
    tags: z.catch(z.optional(z.string()), undefined),
    question: z.catch(z.optional(z.string()), undefined),
  }),
  shouldReload: false,
  loaderDeps: ({ search }) => search,
  remountDeps: ({ params }) => params,
  loader: async ({ params, deps, parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise;
    if (!loaderData) throw new Error("Missing loader data");
    const { visibleQuestions } = loaderData;
    const questionId = deps.question ?? visibleQuestions[0]?.question.id;
    const initialQuestion = visibleQuestions.find(
      ({ question }) => question.id === questionId,
    );

    if (!initialQuestion) {
      throw redirect({
        to: "/question-banks/atpl-a/subjects/$subject/$chapter",
        params,
        search: deps,
        replace: true,
      });
    }

    const { id, title, bankTitle } = loaderData;
    return { id, title, bankTitle };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.title ?? loaderData?.id} · ${loaderData?.bankTitle} · Chair Flight`,
      },
    ],
  }),
});
