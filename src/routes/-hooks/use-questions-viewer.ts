import { useCallback, useEffect, useMemo, useState } from "react";
import { getRandomId } from "../../libs/base/random";
import { getQuestionAnnexes } from "../../libs/core/question-bank/get-question-annexes";
import { createTestQuestion } from "../../libs/core/tests/create-test-question";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useTabs } from "../../libs/ui/hooks/use-tabs";
import type { QuestionAnnex } from "../../libs/schemas/app/question-annex";
import type {
  QuestionBankAnnex,
  QuestionBankQuestion,
} from "../../libs/schemas/app/question-bank-index";
import type { QuestionBankName } from "../../libs/schemas/content/question-bank-name";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../libs/schemas/content/question-bank-raw-question-annex-annotation";

type Tab = "info" | "navigation";
type Result = "correct" | "wrong" | null;
type Answer = string | null;

const GRID_ROW_SIZE = 10;

const initAnswers = (a: unknown[]) => Array.from(a, () => null);
const initSeeds = (a: unknown[]) => Array.from(a, () => "K");
const initVariants = (a: unknown[]) => Array.from(a, () => 1);
const initFlags = (a: unknown[]) => Array.from(a, () => false);
const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

const findQuestionIndex = (questions: QuestionBankQuestion[], id?: string) =>
  Math.max(
    questions.findIndex((question) => question.id === id),
    0,
  );

export const useQuestionsViewer = (
  {
    questionViewer,
    initialQuestionId,
  }: {
    questionViewer: {
      questionBank: QuestionBankName;
      contentChapter: string;
      questions: QuestionBankQuestion[];
      learningObjectives: { id: string; text: string }[];
      annexes: QuestionBankAnnex[];
    };
    initialQuestionId?: string;
  },
  config: {
    enableInformation: boolean;
    enableNavigation: boolean;
    enableShuffling: boolean;
    enableFlags?: boolean;
    enableLink?: boolean;
    enableOpenQuestion?: boolean;
  },
) => {
  const { questionBank, contentChapter, questions, annexes } = questionViewer;
  const { enableInformation, enableNavigation, enableShuffling } = config;
  const { enableFlags = false, enableLink = false } = config;
  const { enableOpenQuestion = false } = config;

  const annexModal = useDisclose();
  const { currentTab, switchTo } = useTabs<Tab | undefined>(undefined);
  const [questionIndex, setQuestionIndex] = useState(() =>
    findQuestionIndex(questions, initialQuestionId),
  );
  const [shakes, setShakes] = useState(0);
  const [copied, setCopied] = useState(false);
  const [selectedAnnex, setSelectedAnnex] = useState<{
    annex?: QuestionAnnex;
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
  const variantCount = bankQuestion?.numberOfVariants ?? 0;

  const questionAnnexes = useMemo(
    () =>
      bankQuestion
        ? getQuestionAnnexes(bankQuestion, questionBank, annexes)
        : [],
    [bankQuestion, questionBank, annexes],
  );

  const generatedQuestion = useMemo(() => {
    if (!bankQuestion) return null;
    return createTestQuestion({
      id: bankQuestion.id,
      templates: bankQuestion.templates,
      annexes: questionAnnexes,
      seed,
      forcedVariant: variant,
    });
  }, [bankQuestion, questionAnnexes, seed, variant]);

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

  const showQuestionOnMobile = useCallback(() => {
    if (!isDesktop()) switchTo(undefined);
  }, [switchTo]);

  const toggleTab = useCallback(
    (tab: Tab) => switchTo(currentTab === tab ? undefined : tab),
    [currentTab, switchTo],
  );

  const toggleInfo = useCallback(() => toggleTab("info"), [toggleTab]);
  const toggleNavigation = useCallback(
    () => toggleTab("navigation"),
    [toggleTab],
  );

  const goToQuestion = useCallback(
    (index: number) => {
      if (index < 0 || index >= questions.length) return;
      setQuestionIndex(index);
    },
    [questions.length],
  );

  const selectQuestion = useCallback(
    (index: number) => {
      goToQuestion(index);
      showQuestionOnMobile();
    },
    [goToQuestion, showQuestionOnMobile],
  );

  const previousQuestion = useCallback(
    () => goToQuestion(questionIndex - 1),
    [goToQuestion, questionIndex],
  );

  const nextQuestion = useCallback(
    () => goToQuestion(questionIndex + 1),
    [goToQuestion, questionIndex],
  );

  const clearAnswer = useCallback(() => {
    setAnswers((previous) => previous.with(questionIndex, null));
    setResults((previous) => previous.with(questionIndex, null));
  }, [questionIndex]);

  const changeVariant = useCallback(
    (nextVariant: number) => {
      setShakes((previous) => previous + 1);
      setVariants((previous) => previous.with(questionIndex, nextVariant));
      clearAnswer();
      showQuestionOnMobile();
    },
    [questionIndex, clearAnswer, showQuestionOnMobile],
  );

  const reshuffle = useCallback(
    (nextVariant: number) => {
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
    },
    [bankQuestion, questionIndex, clearAnswer, showQuestionOnMobile],
  );

  const shuffleQuestion = useCallback(() => {
    const randomVariant = 1 + Math.floor(Math.random() * variantCount);
    reshuffle(variantCount > 0 ? randomVariant : 1);
  }, [reshuffle, variantCount]);

  const shuffleNextVariant = useCallback(() => {
    reshuffle(variantCount > 0 ? (variant % variantCount) + 1 : 1);
  }, [reshuffle, variant, variantCount]);

  const toggleFlag = useCallback(() => {
    setFlags((previous) =>
      previous.with(questionIndex, !previous[questionIndex]),
    );
  }, [questionIndex]);

  const copyLink = useCallback(() => {
    if (!bankQuestion) return;
    const path = `/question-banks/${questionBank}/questions/${bankQuestion.id}`;
    navigator.clipboard.writeText(`${window.location.origin}${path}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [questionBank, bankQuestion]);

  const selectOption = useCallback(
    (optionId: string) => {
      const correct = optionId === generatedQuestion?.correctOptionId;
      setAnswers((previous) => previous.with(questionIndex, optionId));
      setResults((previous) =>
        previous.with(questionIndex, correct ? "correct" : "wrong"),
      );
    },
    [generatedQuestion, questionIndex],
  );

  const selectOptionByIndex = useCallback(
    (index: number) => {
      const option = generatedQuestion?.options[index];
      if (!option || selectedOptionId) return;
      selectOption(option.id);
    },
    [generatedQuestion, selectedOptionId, selectOption],
  );

  const moveOptionFocus = useCallback(
    (offset: number) => {
      const next =
        focusedOption === undefined
          ? 0
          : Math.max(0, Math.min(lastOptionIndex, focusedOption + offset));
      setOptionFocus(next);
      setOptionFocusQuestion(questionIndex);
    },
    [focusedOption, lastOptionIndex, questionIndex],
  );

  const onAnnexClick = useCallback(
    (annex: QuestionAnnex, editable: boolean) => {
      setSelectedAnnex({ annex, editable });
      annexModal.open();
    },
    [annexModal.open],
  );

  const onDrawingsChange = useCallback(
    (drawings: Annotation[]) => {
      const key = `${bankQuestion?.id}|${selectedAnnex.annex?.id}`;
      setDrawingsByAnnex((previous) => ({ ...previous, [key]: drawings }));
    },
    [bankQuestion, selectedAnnex],
  );

  const shortcutShuffle = useCallback(() => {
    if (!enableShuffling) return;
    shuffleQuestion();
  }, [enableShuffling, shuffleQuestion]);

  const shortcutNextVariant = useCallback(() => {
    if (!enableShuffling) return;
    shuffleNextVariant();
  }, [enableShuffling, shuffleNextVariant]);

  const shortcutNavigation = useCallback(() => {
    if (!enableNavigation) return;
    toggleNavigation();
  }, [enableNavigation, toggleNavigation]);

  const shortcutInformation = useCallback(() => {
    if (!enableInformation) return;
    toggleInfo();
  }, [enableInformation, toggleInfo]);

  const shortcutFlag = useCallback(() => {
    if (!enableFlags) return;
    toggleFlag();
  }, [enableFlags, toggleFlag]);

  const shortcutOption1 = useCallback(
    () => selectOptionByIndex(0),
    [selectOptionByIndex],
  );
  const shortcutOption2 = useCallback(
    () => selectOptionByIndex(1),
    [selectOptionByIndex],
  );
  const shortcutOption3 = useCallback(
    () => selectOptionByIndex(2),
    [selectOptionByIndex],
  );
  const shortcutOption4 = useCallback(
    () => selectOptionByIndex(3),
    [selectOptionByIndex],
  );

  const shortcutArrowUp = useCallback(() => {
    if (gridNavigationEnabled)
      return goToQuestion(questionIndex - GRID_ROW_SIZE);
    if (!optionNavigationEnabled) return;
    moveOptionFocus(-1);
  }, [
    gridNavigationEnabled,
    goToQuestion,
    questionIndex,
    optionNavigationEnabled,
    moveOptionFocus,
  ]);

  const shortcutArrowDown = useCallback(() => {
    if (gridNavigationEnabled)
      return goToQuestion(questionIndex + GRID_ROW_SIZE);
    if (!optionNavigationEnabled) return;
    moveOptionFocus(1);
  }, [
    gridNavigationEnabled,
    goToQuestion,
    questionIndex,
    optionNavigationEnabled,
    moveOptionFocus,
  ]);

  const shortcutArrowLeft = useCallback(() => {
    if (!enableNavigation) return;
    previousQuestion();
  }, [enableNavigation, previousQuestion]);

  const shortcutArrowRight = useCallback(() => {
    if (!enableNavigation) return;
    nextQuestion();
  }, [enableNavigation, nextQuestion]);

  const shortcutEnter = useCallback(() => {
    if (!optionNavigationEnabled || focusedOption === undefined) return;
    selectOptionByIndex(focusedOption);
  }, [optionNavigationEnabled, focusedOption, selectOptionByIndex]);

  const shortcuts = useMemo(
    () => ({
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
    }),
    [
      shortcutShuffle,
      shortcutNextVariant,
      shortcutNavigation,
      shortcutInformation,
      shortcutFlag,
      shortcutOption1,
      shortcutOption2,
      shortcutOption3,
      shortcutOption4,
      shortcutArrowUp,
      shortcutArrowDown,
      shortcutArrowLeft,
      shortcutArrowRight,
      shortcutEnter,
    ],
  );

  const learningObjectives = useMemo(() => {
    if (!bankQuestion) return [];
    const ids = [contentChapter, ...bankQuestion.learningObjectiveIds];
    return ids.map((id) => ({
      id,
      text: questionViewer.learningObjectives.find((item) => item.id === id)
        ?.text,
      link: {
        to: "/question-banks/$questionBank/content/$contentId" as const,
        params: { questionBank, contentId: id },
      },
    }));
  }, [bankQuestion, contentChapter, questionBank, questionViewer]);

  const navigationItems = useMemo(
    () =>
      questions.map((question, index) => ({
        id: question.id,
        status: results[index] ?? ("unanswered" as const),
        flagged: flags[index],
      })),
    [questions, results, flags],
  );

  useEffect(() => {
    setDrawingsByAnnex({});
    setSeeds(initSeeds(questions));
    setVariants(initVariants(questions));
    setAnswers(initAnswers(questions));
    setResults(initAnswers(questions));
    setFlags(initFlags(questions));
    setQuestionIndex(findQuestionIndex(questions, initialQuestionId));
  }, [questions, initialQuestionId]);

  useEffect(() => {
    annexModal.close();
  }, [questionIndex, annexModal.close]);

  useKeyboardShortcuts(shortcuts);

  return {
    questionIndex,
    viewerHeader: {
      title: bankQuestion?.id,
      openQuestion:
        enableOpenQuestion && bankQuestion
          ? {
              to: "/question-banks/$questionBank/questions/$question" as const,
              params: { questionBank, question: bankQuestion.id },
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
      variants: (bankQuestion?.previews ?? []).map((preview, index) => ({
        variant: index + 1,
        question: preview.question,
        answer: preview.answer,
      })),
      selectedVariant: variant,
      onVariantChange: changeVariant,
    },
    annexModal: { open: annexModal.isOpen, onClose: annexModal.close },
    annexViewer: {
      href: selectedAnnex.annex?.href ?? "",
      width: selectedAnnex.annex?.width,
      height: selectedAnnex.annex?.height,
      annotations: selectedAnnex.annex?.annotations,
      editable: selectedAnnex.editable,
      drawings:
        drawingsByAnnex[`${bankQuestion?.id}|${selectedAnnex.annex?.id}`],
      onDrawingsChange,
      onClose: annexModal.close,
    },
  };
};
