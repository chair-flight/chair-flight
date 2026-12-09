import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { z } from "zod/mini";
import { getRandomId } from "../../libs/base/random";
import { createTestQuestion } from "../../libs/core/tests/create-test-question";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionLearningObjectivesTable } from "../../libs/ui/components/base/question-learning-objectives-table";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionVariantCards } from "../../libs/ui/components/base/question-variant-cards";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { QuestionViewerHeader } from "../../libs/ui/components/base/question-viewer-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useTabs } from "../../libs/ui/hooks/use-tabs";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import type { Annex } from "../../libs/ui/types/annex";

type Tab = "info" | "navigation";
type Result = "correct" | "wrong" | null;
type Answer = string | null;

const GRID_ROW_SIZE = 10;

const initAnswers = (a: unknown[]) => Array.from(a, () => null);
const initSeeds = (a: unknown[]) => Array.from(a, () => "K");
const initVariants = (a: unknown[]) => Array.from(a, () => 1);
const initFlags = (a: unknown[]) => Array.from(a, () => false);
const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

const paramsSchema = z.object({
  question: z.string(),
});

type ParamsType = z.infer<typeof paramsSchema>;

const getQuestionPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get("atpl-a");
    const question = index.questionsMap.get(data.question);
    if (!question) throw notFound();

    const subject = index.subjectsMap.get(question.subjectId);
    const chapter = index.chaptersMap.get(question.chapterId);
    if (!subject || !chapter) throw notFound();

    const annexes = index.annexes.filter((a) =>
      question.annexIds.includes(a.id),
    );
    const learningObjectives = question.learningObjectiveIds.map((id) => ({
      id,
      text: index.learningObjectivesMap.get(id)?.text ?? "",
    }));

    return {
      shortTitle: index.shortTitle,
      questionViewer: {
        contentChapter: chapter.id,
        questions: [question],
        learningObjectives,
        annexes,
      },
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: {
            to: `/question-banks/atpl-a` as const,
          },
        },
        {
          label: "Questions",
          link: {
            to: `/question-banks/atpl-a` as const,
          },
        },
        {
          label: question.id,
          mono: true,
        },
      ],
    };
  });

const QuestionPage: FC = () => {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { questionViewer } = data;
  const { contentChapter, questions, annexes } = questionViewer;
  const enableInformation = true;
  const enableNavigation = false;
  const enableShuffling = true;
  const enableFlags = false;
  const enableLink = true;
  const enableOpenQuestion = false;

  const annexModal = useDisclose();
  const { currentTab, switchTo } = useTabs<Tab | undefined>(undefined);
  const [questionIndex, setQuestionIndex] = useState(() => 0);
  const [shakes, setShakes] = useState(0);
  const [copied, setCopied] = useState(false);
  const [selectedAnnex, setSelectedAnnex] = useState<{
    annex?: Annex;
    editable: boolean;
  }>({ editable: false });
  const [drawingsByAnnex, setDrawingsByAnnex] = useState<
    Record<string, Annotation[]>
  >({});
  const [optionFocus, setOptionFocus] = useState<number | null>(null);
  const [optionFocusQuestion, setOptionFocusQuestion] = useState(0);
  const [seeds, setSeeds] = useState<string[]>(() => initSeeds(questions));
  const [variants, setVariants] = useState<number[]>(() =>
    initVariants(questions),
  );
  const [answers, setAnswers] = useState<Answer[]>(() =>
    initAnswers(questions),
  );
  const [results, setResults] = useState<Result[]>(() =>
    initAnswers(questions),
  );
  const [flags, setFlags] = useState<boolean[]>(() => initFlags(questions));

  const bankQuestion = questions[questionIndex];
  const seed = seeds[questionIndex] ?? "K";
  const variant = variants[questionIndex] ?? 1;
  const selectedOptionId = answers[questionIndex] ?? null;
  const variantCount = bankQuestion?.variants.length ?? 0;

  const questionAnnexes = bankQuestion
    ? annexes.filter((annex) => bankQuestion.annexIds.includes(annex.id))
    : [];

  const generatedQuestion = bankQuestion
    ? createTestQuestion({
        question: bankQuestion,
        annexes: questionAnnexes,
        seed,
        forcedVariant: variant,
      })
    : null;

  const lastOptionIndex = (generatedQuestion?.options.length ?? 0) - 1;
  const optionNavigationEnabled =
    currentTab !== "navigation" && !selectedOptionId && lastOptionIndex >= 0;
  const gridNavigationEnabled = enableNavigation && currentTab === "navigation";
  const focusedOption =
    optionFocus === null
      ? undefined
      : optionFocusQuestion === questionIndex
        ? Math.min(optionFocus, Math.max(lastOptionIndex, 0))
        : 0;

  const showQuestionOnMobile = () => {
    if (!isDesktop()) switchTo(undefined);
  };

  const toggleTab = (tab: Tab) =>
    switchTo(currentTab === tab ? undefined : tab);

  const toggleInfo = () => toggleTab("info");
  const toggleNavigation = () => toggleTab("navigation");

  const goToQuestion = (index: number) => {
    if (index < 0 || index >= questions.length) return;
    setQuestionIndex(index);
  };

  const selectQuestion = (index: number) => {
    goToQuestion(index);
    showQuestionOnMobile();
  };

  const previousQuestion = () => goToQuestion(questionIndex - 1);

  const nextQuestion = () => goToQuestion(questionIndex + 1);

  const clearAnswer = () => {
    setAnswers((previous) => previous.with(questionIndex, null));
    setResults((previous) => previous.with(questionIndex, null));
  };

  const changeVariant = (nextVariant: number) => {
    setShakes((previous) => previous + 1);
    setVariants((previous) => previous.with(questionIndex, nextVariant));
    clearAnswer();
    showQuestionOnMobile();
  };

  const reshuffle = (nextVariant: number) => {
    const prefix = `${bankQuestion?.id}|`;
    setDrawingsByAnnex((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(([key]) => !key.startsWith(prefix)),
      ),
    );
    setShakes((previous) => previous + 1);
    setSeeds((previous) => previous.with(questionIndex, getRandomId()));
    setVariants((previous) => previous.with(questionIndex, nextVariant));
    clearAnswer();
    showQuestionOnMobile();
  };

  const shuffleQuestion = () => {
    const randomVariant = 1 + Math.floor(Math.random() * variantCount);
    reshuffle(variantCount > 0 ? randomVariant : 1);
  };

  const shuffleNextVariant = () => {
    reshuffle(variantCount > 0 ? (variant % variantCount) + 1 : 1);
  };

  const toggleFlag = () => {
    setFlags((previous) =>
      previous.with(questionIndex, !previous[questionIndex]),
    );
  };

  const copyLink = () => {
    if (!bankQuestion) return;
    const path = `/question-banks/atpl-a/questions/${bankQuestion.id}`;
    navigator.clipboard.writeText(`${window.location.origin}${path}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const selectOption = (optionId: string) => {
    const correct = optionId === generatedQuestion?.correctOptionId;
    setAnswers((previous) => previous.with(questionIndex, optionId));
    setResults((previous) =>
      previous.with(questionIndex, correct ? "correct" : "wrong"),
    );
  };

  const selectOptionByIndex = (index: number) => {
    const option = generatedQuestion?.options[index];
    if (!option || selectedOptionId) return;
    selectOption(option.id);
  };

  const moveOptionFocus = (offset: number) => {
    const next =
      focusedOption === undefined
        ? 0
        : Math.max(0, Math.min(lastOptionIndex, focusedOption + offset));
    setOptionFocus(next);
    setOptionFocusQuestion(questionIndex);
  };

  const onAnnexClick = (annex: Annex, editable: boolean) => {
    setSelectedAnnex({ annex, editable });
    annexModal.open();
  };

  const onDrawingsChange = (drawings: Annotation[]) => {
    const key = `${bankQuestion?.id}|${selectedAnnex.annex?.id}`;
    setDrawingsByAnnex((previous) => ({ ...previous, [key]: drawings }));
  };

  const shortcutShuffle = () => {
    if (!enableShuffling) return;
    shuffleQuestion();
  };

  const shortcutNextVariant = () => {
    if (!enableShuffling) return;
    shuffleNextVariant();
  };

  const shortcutNavigation = () => {
    if (!enableNavigation) return;
    toggleNavigation();
  };

  const shortcutInformation = () => {
    if (!enableInformation) return;
    toggleInfo();
  };

  const shortcutFlag = () => {
    if (!enableFlags) return;
    toggleFlag();
  };

  const shortcutOption1 = () => selectOptionByIndex(0);
  const shortcutOption2 = () => selectOptionByIndex(1);
  const shortcutOption3 = () => selectOptionByIndex(2);
  const shortcutOption4 = () => selectOptionByIndex(3);

  const shortcutArrowUp = () => {
    if (gridNavigationEnabled) {
      return goToQuestion(questionIndex - GRID_ROW_SIZE);
    }
    if (!optionNavigationEnabled) return;
    moveOptionFocus(-1);
  };

  const shortcutArrowDown = () => {
    if (gridNavigationEnabled) {
      return goToQuestion(questionIndex + GRID_ROW_SIZE);
    }
    if (!optionNavigationEnabled) return;
    moveOptionFocus(1);
  };

  const shortcutArrowLeft = () => {
    if (!enableNavigation) return;
    previousQuestion();
  };

  const shortcutArrowRight = () => {
    if (!enableNavigation) return;
    nextQuestion();
  };

  const shortcutEnter = () => {
    if (!optionNavigationEnabled || focusedOption === undefined) return;
    selectOptionByIndex(focusedOption);
  };

  const shortcuts = {
    r: shortcutShuffle,
    v: shortcutNextVariant,
    n: shortcutNavigation,
    i: shortcutInformation,
    e: shortcutInformation,
    f: shortcutFlag,
    "1": shortcutOption1,
    "2": shortcutOption2,
    "3": shortcutOption3,
    "4": shortcutOption4,
    arrowup: shortcutArrowUp,
    arrowdown: shortcutArrowDown,
    arrowleft: shortcutArrowLeft,
    arrowright: shortcutArrowRight,
    enter: shortcutEnter,
    " ": shortcutEnter,
  };

  const learningObjectiveIds = bankQuestion
    ? [contentChapter, ...bankQuestion.learningObjectiveIds]
    : [];
  const learningObjectives = learningObjectiveIds.map((id) => ({
    id,
    text: questionViewer.learningObjectives.find((item) => item.id === id)
      ?.text,
  }));

  const navigationItems = questions.map((question, index) => ({
    id: question.id,
    status: results[index] ?? ("unanswered" as const),
    flagged: flags[index],
  }));

  useEffect(() => {
    setDrawingsByAnnex({});
    setSeeds(initSeeds(questions));
    setVariants(initVariants(questions));
    setAnswers(initAnswers(questions));
    setResults(initAnswers(questions));
    setFlags(initFlags(questions));
    setQuestionIndex(0);
  }, [questions]);

  const { close: closeAnnexModal } = annexModal;

  const closedForQuestionIndex = useRef(questionIndex);

  useEffect(() => {
    if (closedForQuestionIndex.current === questionIndex) return;
    closedForQuestionIndex.current = questionIndex;
    closeAnnexModal();
  }, [questionIndex, closeAnnexModal]);

  useKeyboardShortcuts(shortcuts);

  const viewer = {
    questionIndex,
    viewerHeader: {
      title: bankQuestion?.id,
      openQuestion:
        enableOpenQuestion && bankQuestion
          ? {
              to: "/question-banks/atpl-a/questions/$question" as const,
              params: { question: bankQuestion.id },
            }
          : undefined,
      link: enableLink ? { copied, onCopy: copyLink } : undefined,
      shuffle: enableShuffling
        ? { count: shakes, onShuffle: shuffleQuestion }
        : undefined,
      flag: enableFlags
        ? { flagged: flags[questionIndex] ?? false, onToggle: toggleFlag }
        : undefined,
      infoPanel: enableInformation
        ? { open: currentTab === "info", onToggle: toggleInfo }
        : undefined,
      questionNavigation: enableNavigation
        ? {
            currentIndex: questionIndex,
            total: questions.length,
            open: currentTab === "navigation",
            onToggle: toggleNavigation,
            onPrevious: previousQuestion,
            onNext: nextQuestion,
          }
        : undefined,
    },
    viewerBody: { currentTab, onTabChange: switchTo, shakes },
    questionMultipleChoice: {
      title: bankQuestion?.id,
      question: generatedQuestion?.question ?? "",
      options: generatedQuestion?.options ?? [],
      explanation: generatedQuestion?.explanation,
      annexes: generatedQuestion?.annexes,
      selectedOptionId: selectedOptionId ?? undefined,
      focusedOptionIndex: focusedOption,
      correctOptionId: generatedQuestion?.correctOptionId,
      showResult: Boolean(selectedOptionId),
      disabled: Boolean(selectedOptionId),
      flagged: flags[questionIndex] ?? false,
      onOptionClick: selectOption,
      onAnnexClick,
    },
    questionExplanation: {
      explanation: generatedQuestion?.explanation,
      annexes: generatedQuestion?.annexes,
      onAnnexClick,
    },
    learningObjectives,
    navigation: {
      items: navigationItems,
      currentIndex: questionIndex,
      onSelect: selectQuestion,
    },
    variants: {
      variants: (bankQuestion?.variants ?? []).map((item, index) => ({
        variant: index + 1,
        question: item.question,
        answer: item.options.find((option) => option.correct)?.text ?? "",
      })),
      selectedVariant: variant,
      onVariantChange: changeVariant,
    },
    annexModal: { open: annexModal.isOpen, onClose: annexModal.close },
    annexViewer: {
      href: selectedAnnex.annex?.href ?? "",
      width: selectedAnnex.annex?.width,
      height: selectedAnnex.annex?.height,
      editable: selectedAnnex.editable,
      drawings:
        drawingsByAnnex[`${bankQuestion?.id}|${selectedAnnex.annex?.id}`],
      onDrawingsChange,
      onClose: annexModal.close,
    },
  };

  useEffect(() => {
    if (!search.breadcrumbs) return;
    navigate({
      to: ".",
      search: (previous) => ({ ...previous, breadcrumbs: undefined }),
      replace: true,
    });
  }, [search.breadcrumbs, navigate]);

  const trail = data.breadcrumbs;
  const breadcrumbs = trail.map((item, index) =>
    index === trail.length - 1 ? { ...item, link: undefined } : item,
  );

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <main
        data-scroll-reset
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
          "overflow-y-hidden!",
        )}
      >
        <div className="flex h-full min-h-0 flex-col">
          <QuestionViewerHeader {...viewer.viewerHeader} />
          <div className="min-h-0 flex-1">
            <QuestionViewerBody {...viewer.viewerBody}>
              <QuestionViewerBody.Main>
                <QuestionMultipleChoice {...viewer.questionMultipleChoice} />
              </QuestionViewerBody.Main>
              <QuestionViewerBody.Aside tab="info" title="Explanation">
                <QuestionExplanation {...viewer.questionExplanation} />
                <QuestionLearningObjectivesTable
                  learningObjectives={viewer.learningObjectives}
                />
                {viewer.variants.variants.length > 1 && (
                  <>
                    <h3
                      className={cn(
                        "m-0 text-xs font-semibold tracking-wider text-muted",
                        "uppercase",
                      )}
                    >
                      Variants
                    </h3>
                    <QuestionVariantCards {...viewer.variants} />
                  </>
                )}
              </QuestionViewerBody.Aside>
            </QuestionViewerBody>
          </div>
        </div>
        <Modal {...viewer.annexModal}>
          <QuestionAnnexViewer {...viewer.annexViewer} />
        </Modal>
      </main>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/questions/$question",
)({
  component: QuestionPage,
  validateSearch: z.object({
    breadcrumbs: z.catch(
      z.optional(
        z.array(
          z.object({
            label: z.string(),
            mono: z.optional(z.boolean()),
            link: z.optional(
              z.object({
                to: z.string(),
                params: z.record(z.string(), z.string()),
                search: z.optional(z.record(z.string(), z.string())),
              }),
            ),
          }),
        ),
      ),
      undefined,
    ),
  }),
  staleTime: Infinity,
  loader: async ({ params, location }) => {
    const data = await getQuestionPageData({
      data: params as ParamsType,
    });
    const { breadcrumbs: incoming } = location.search as {
      breadcrumbs?: { label: string; mono?: boolean }[];
    };
    return { ...data, breadcrumbs: incoming ?? data.breadcrumbs };
  },
  head: ({ loaderData }) =>
    buildPageHead({
      title: `${loaderData?.questionViewer.questions[0].id} · ${loaderData?.shortTitle}`,
    }),
});
