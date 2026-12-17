import { useState } from "react";
import { getRandomId } from "../../../libs/base/random";
import { createTestQuestion } from "../../../libs/core/tests/create-test-question";
import { useKeyboardShortcuts } from "../../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../../libs/ui/hooks/use-media-query";
import type { QuestionBankIndexAnnex } from "../../../libs/schemas/question-bank-index/question-bank-index-annex";
import type { QuestionBankIndexQuestion } from "../../../libs/schemas/question-bank-index/question-bank-index-question";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import type { Annex } from "../../../libs/ui/types/annex";

type MultipleQuestionViewerConfig = {
  annexes: QuestionBankIndexAnnex[];
  chapterId: string;
  initialQuestionId: string | undefined;
  exit: () => void;
};

type Tab = "info" | "navigation";

const GRID_ROW_SIZE = 10;

export const useMultipleQuestionViewer = (
  items: { question: QuestionBankIndexQuestion; variant: number }[],
  config: MultipleQuestionViewerConfig,
) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [currentTab, setCurrentTab] = useState<Tab>();
  const [questionIndex, setQuestionIndex] = useState(() =>
    Math.max(
      items.findIndex((i) => i.question.id === config.initialQuestionId),
      0,
    ),
  );
  const [seeds, setSeeds] = useState(() => items.map(() => "K"));
  const [variants, setVariants] = useState(() => items.map((i) => i.variant));
  const [answers, setAnswers] = useState<
    ({ optionId: string; correct: boolean } | undefined)[]
  >(() => items.map(() => undefined));
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number>();
  const [shakes, setShakes] = useState(0);
  const [openedAnnex, setOpenedAnnex] = useState<{
    annex: Annex;
    editable: boolean;
  }>();
  const [drawingsByAnnex, setDrawingsByAnnex] = useState<
    Record<string, Annotation[]>
  >({});

  const question = items[questionIndex].question;
  const variant = variants[questionIndex] ?? question.variants[0].variantId;
  const variantIds = question.variants.map((v) => v.variantId);
  const variantCount = variantIds.length;
  const selectedOptionId = answers[questionIndex]?.optionId;
  const isAnswered = Boolean(selectedOptionId);
  const generatedQuestion = createTestQuestion({
    question,
    annexes: config.annexes.filter((a) => question.annexIds.includes(a.id)),
    seed: seeds[questionIndex] ?? "K",
    forcedVariant: variant,
  });
  const optionCount = generatedQuestion.options.length;
  const isNavigationOpen = currentTab === "navigation";
  const isOptionNavigationEnabled =
    !isNavigationOpen && !isAnswered && optionCount > 0;
  const drawingKey = `${question.id}|${openedAnnex?.annex.id}`;

  const toggleTab = (tab: Tab) => {
    setCurrentTab(currentTab === tab ? undefined : tab);
  };

  const exit = () => {
    const isSheetOpen = !isDesktop && currentTab !== undefined;
    if (isSheetOpen) {
      setCurrentTab(undefined);
    } else {
      config.exit();
    }
  };

  const goToQuestion = (index: number) => {
    const isMissing = !items[index];
    if (isMissing) return;
    setQuestionIndex(index);
    setFocusedOptionIndex(undefined);
    setOpenedAnnex(undefined);
  };

  const selectQuestion = (index: number) => {
    goToQuestion(index);
    if (!isDesktop) setCurrentTab(undefined);
  };

  const resetAnswer = () => {
    setShakes(shakes + 1);
    setAnswers(answers.with(questionIndex, undefined));
    setFocusedOptionIndex(undefined);
    if (!isDesktop) setCurrentTab(undefined);
  };

  const changeVariant = (nextVariant: number) => {
    setVariants(variants.with(questionIndex, nextVariant));
    resetAnswer();
  };

  const shuffle = (nextVariant: number) => {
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

  const shuffleRandomly = () => {
    shuffle(variantIds[Math.floor(Math.random() * variantCount)]);
  };

  const selectOption = (optionIndex: number) => {
    const option = generatedQuestion.options[optionIndex];
    if (isAnswered || !option) return;
    setAnswers(
      answers.with(questionIndex, {
        optionId: option.id,
        correct: option.id === generatedQuestion.correctOptionId,
      }),
    );
  };

  const cycleOptionFocus = (offset: 1 | -1) => {
    if (!isOptionNavigationEnabled) return;
    const base = focusedOptionIndex ?? (offset > 0 ? -1 : 0);
    setFocusedOptionIndex((base + offset + optionCount) % optionCount);
  };

  const selectFocusedOption = () => {
    if (!isOptionNavigationEnabled || focusedOptionIndex === undefined) return;
    selectOption(focusedOptionIndex);
  };

  const onAnnexClick = (annex: Annex, editable: boolean) => {
    setOpenedAnnex({ annex, editable });
  };

  useKeyboardShortcuts({
    r: () => shuffleRandomly(),
    v: () =>
      shuffle(variantIds[(variantIds.indexOf(variant) + 1) % variantCount]),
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
    enter: () => selectFocusedOption(),
    " ": () => selectFocusedOption(),
    ...(isNavigationOpen
      ? {
          arrowup: () => goToQuestion(questionIndex - GRID_ROW_SIZE),
          arrowdown: () => goToQuestion(questionIndex + GRID_ROW_SIZE),
        }
      : undefined),
  });

  return {
    annexDialog: {
      isOpen: openedAnnex !== undefined,
      viewer: {
        drawings: drawingsByAnnex[drawingKey],
        editable: openedAnnex?.editable,
        height: openedAnnex?.annex.height,
        href: openedAnnex?.annex.href ?? "",
        width: openedAnnex?.annex.width,
        onDrawingsChange: (drawings: Annotation[]) =>
          setDrawingsByAnnex({ ...drawingsByAnnex, [drawingKey]: drawings }),
      },
      close: () => setOpenedAnnex(undefined),
    },
    currentQuestion: {
      annexes: generatedQuestion.annexes,
      correctOptionId: generatedQuestion.correctOptionId,
      disabled: isAnswered,
      explanationButton: {
        active: currentTab === "info",
        onClick: () => toggleTab("info"),
      },
      focusedOptionIndex,
      options: generatedQuestion.options,
      question: generatedQuestion.question,
      selectedOptionId,
      showResult: isAnswered,
      shuffleButton: { count: shakes, onClick: shuffleRandomly },
      title: question.id,
      onAnnexClick,
      onOptionClick: (optionId: string) =>
        selectOption(
          generatedQuestion.options.findIndex((o) => o.id === optionId),
        ),
    },
    explanation: {
      annexes: generatedQuestion.annexes,
      explanation: generatedQuestion.explanation,
      onAnnexClick,
    },
    header: {
      exitButton: { onClick: exit },
      questionNavigation: {
        currentIndex: questionIndex,
        open: isNavigationOpen,
        total: items.length,
        onNext: () => goToQuestion(questionIndex + 1),
        onPrevious: () => goToQuestion(questionIndex - 1),
        onToggle: () => toggleTab("navigation"),
      },
    },
    learningObjectives: {
      learningObjectives: [
        config.chapterId,
        ...question.learningObjectiveIds,
      ].map((id) => ({ id, text: undefined })),
    },
    navigation: {
      currentIndex: questionIndex,
      items: items.map((item, index) => ({
        id: item.question.id,
        status: !answers[index]
          ? ("unanswered" as const)
          : answers[index].correct
            ? ("correct" as const)
            : ("wrong" as const),
      })),
      onSelect: selectQuestion,
    },
    tabs: {
      currentTab,
      shakes,
      onTabChange: setCurrentTab,
    },
    variantCards:
      variantCount > 1
        ? {
            selectedVariant: variant,
            variants: question.variants.map((item) => ({
              variant: item.variantId,
              question: item.question,
              answer: item.options.find((o) => o.correct)?.text ?? "",
            })),
            onVariantChange: changeVariant,
          }
        : undefined,
  };
};
