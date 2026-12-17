import { useState } from "react";
import { getRandomId } from "../../../libs/base/random";
import { createTestQuestion } from "../../../libs/core/tests/create-test-question";
import { useKeyboardShortcuts } from "../../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../../libs/ui/hooks/use-media-query";
import type { QuestionBankIndexAnnex } from "../../../libs/schemas/question-bank-index/question-bank-index-annex";
import type { QuestionBankIndexQuestion } from "../../../libs/schemas/question-bank-index/question-bank-index-question";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import type { Annex } from "../../../libs/ui/types/annex";

type SingleQuestionViewerConfig = {
  annexes: QuestionBankIndexAnnex[];
  initialSeed: string | undefined;
  initialVariant: number | undefined;
};

export const useSingleQuestionViewer = (
  question: QuestionBankIndexQuestion,
  config: SingleQuestionViewerConfig,
) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [currentTab, setCurrentTab] = useState<"info">();
  const [seed, setSeed] = useState(config.initialSeed ?? "K");
  const [variant, setVariant] = useState(
    config.initialVariant ?? question.variants[0].variantId,
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string>();
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number>();
  const [shakes, setShakes] = useState(0);
  const [openedAnnex, setOpenedAnnex] = useState<{
    annex: Annex;
    editable: boolean;
  }>();
  const [drawingsByAnnex, setDrawingsByAnnex] = useState<
    Record<string, Annotation[]>
  >({});

  const variantIds = question.variants.map((v) => v.variantId);
  const variantCount = variantIds.length;
  const isAnswered = Boolean(selectedOptionId);
  const generatedQuestion = createTestQuestion({
    question,
    annexes: config.annexes,
    seed,
    forcedVariant: variant,
  });
  const optionCount = generatedQuestion.options.length;
  const isOptionNavigationEnabled = !isAnswered && optionCount > 0;
  const drawingKey = openedAnnex?.annex.id ?? "";

  const toggleExplanation = () => {
    setCurrentTab(currentTab ? undefined : "info");
  };

  const resetAnswer = () => {
    setShakes(shakes + 1);
    setSelectedOptionId(undefined);
    setFocusedOptionIndex(undefined);
    if (!isDesktop) setCurrentTab(undefined);
  };

  const changeVariant = (nextVariant: number) => {
    setVariant(nextVariant);
    resetAnswer();
  };

  const shuffle = (nextVariant: number) => {
    setSeed(getRandomId());
    setVariant(nextVariant);
    setDrawingsByAnnex({});
    resetAnswer();
  };

  const shuffleRandomly = () => {
    shuffle(variantIds[Math.floor(Math.random() * variantCount)]);
  };

  const selectOption = (optionIndex: number) => {
    const option = generatedQuestion.options[optionIndex];
    if (isAnswered || !option) return;
    setSelectedOptionId(option.id);
  };

  const cycleOptionFocus = (offset: 1 | -1): boolean => {
    if (!isOptionNavigationEnabled) return false;
    const base = focusedOptionIndex ?? (offset > 0 ? -1 : 0);
    setFocusedOptionIndex((base + offset + optionCount) % optionCount);
    return true;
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
    i: () => toggleExplanation(),
    e: () => toggleExplanation(),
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
    enter: () => selectFocusedOption(),
    " ": () => selectFocusedOption(),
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
        onClick: toggleExplanation,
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
