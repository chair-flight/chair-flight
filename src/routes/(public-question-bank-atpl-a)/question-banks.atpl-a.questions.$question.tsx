import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { getRandomId } from "../../libs/base/random";
import { createTestQuestion } from "../../libs/core/tests/create-test-question";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionLearningObjectivesTable } from "../../libs/ui/components/base/question-learning-objectives-table";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionVariantCards } from "../../libs/ui/components/base/question-variant-cards";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { cn } from "../../libs/ui/utils/cn";
import type { FC } from "react";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import type { Annex } from "../../libs/ui/types/annex";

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
    const learningObjectives = [
      chapter.id,
      ...question.learningObjectiveIds,
    ].map((id) => ({
      id,
      text: index.learningObjectivesMap.get(id)?.text ?? "",
      items: index.learningObjectivesMap.get(id)?.items ?? [],
      source: index.learningObjectivesMap.get(id)?.source ?? "",
    }));

    return {
      shortTitle: index.shortTitle,
      question,
      annexes,
      learningObjectives,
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
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const annexDisclose = useDisclose();
  const { question, annexes, learningObjectives } = data;
  const variantIds = question.variants.map((v) => v.variantId);
  const variantCount = variantIds.length;
  const [currentTab, setCurrentTab] = useState<"info">();
  const [seed, setSeed] = useState(search.seed ?? "K");
  const [variant, setVariant] = useState(
    search.variant ?? question.variants[0].variantId,
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string>();
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number>();
  const [shakes, setShakes] = useState(0);
  const [selectedAnnex, setSelectedAnnex] = useState<Annex>();
  const [annexEditable, setAnnexEditable] = useState(false);
  const [drawingsByAnnex, setDrawingsByAnnex] = useState<
    Record<string, Annotation[]>
  >({});

  const generatedQuestion = createTestQuestion({
    question,
    annexes,
    seed,
    forcedVariant: variant,
  });
  const optionCount = generatedQuestion.options.length;
  const isOptionNavigationEnabled = !selectedOptionId && optionCount > 0;

  const toggleExplanation = (): void => {
    setCurrentTab(currentTab ? undefined : "info");
  };

  const resetAnswer = (): void => {
    setShakes(shakes + 1);
    setSelectedOptionId(undefined);
    setFocusedOptionIndex(undefined);
    if (!isDesktop) setCurrentTab(undefined);
  };

  const changeVariant = (nextVariant: number): void => {
    setVariant(nextVariant);
    resetAnswer();
  };

  const shuffle = (nextVariant: number): void => {
    setSeed(getRandomId());
    setVariant(nextVariant);
    setDrawingsByAnnex({});
    resetAnswer();
  };

  const selectOption = (optionIndex: number): void => {
    const option = generatedQuestion.options[optionIndex];
    if (selectedOptionId || !option) return;
    setSelectedOptionId(option.id);
  };

  const cycleOptionFocus = (offset: number): boolean => {
    if (!isOptionNavigationEnabled) return false;
    const base = focusedOptionIndex ?? (offset > 0 ? -1 : 0);
    setFocusedOptionIndex((base + offset + optionCount) % optionCount);
    return true;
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
    r: () => shuffle(variantIds[Math.floor(Math.random() * variantCount)]),
    v: () =>
      shuffle(variantIds[(variantIds.indexOf(variant) + 1) % variantCount]),
    i: toggleExplanation,
    e: toggleExplanation,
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
    enter: selectFocusedOption,
    " ": selectFocusedOption,
  });

  useEffect(() => {
    if (!search.breadcrumbs) return;
    navigate({
      to: ".",
      search: (previous) => ({ ...previous, breadcrumbs: undefined }),
      replace: true,
    });
  }, [search.breadcrumbs, navigate]);

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={data.breadcrumbs.map((item, index) =>
          index === data.breadcrumbs.length - 1
            ? { ...item, link: undefined }
            : item,
        )}
      />
      <PageMain className="overflow-hidden">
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
                onClick: toggleExplanation,
              }}
              shuffleButton={{
                count: shakes,
                onClick: () =>
                  shuffle(variantIds[Math.floor(Math.random() * variantCount)]),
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
              learningObjectives={learningObjectives}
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
                  variants={question.variants.map((item) => ({
                    variant: item.variantId,
                    question: item.question,
                    answer: item.options.find((o) => o.correct)?.text ?? "",
                  }))}
                  selectedVariant={variant}
                  onVariantChange={changeVariant}
                />
              </>
            )}
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </PageMain>
      <Modal open={annexDisclose.isOpen} onClose={annexDisclose.close}>
        <QuestionAnnexViewer
          href={selectedAnnex?.href ?? ""}
          width={selectedAnnex?.width}
          height={selectedAnnex?.height}
          editable={annexEditable}
          drawings={drawingsByAnnex[selectedAnnex?.id ?? ""]}
          onDrawingsChange={(drawings) =>
            setDrawingsByAnnex({
              ...drawingsByAnnex,
              [selectedAnnex?.id ?? ""]: drawings,
            })
          }
          onClose={annexDisclose.close}
        />
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/questions/$question",
)({
  component: QuestionPage,
  validateSearch: z.object({
    seed: z.catch(z.optional(z.string()), undefined),
    variant: z.catch(z.optional(z.coerce.number()), undefined),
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
  loaderDeps: ({ search }) => ({ variant: search.variant }),
  remountDeps: ({ params, loaderDeps }) => ({ params, loaderDeps }),
  loader: async ({ params, location, deps }) => {
    const data = await getQuestionPageData({
      data: params as ParamsType,
    });
    const { variant } = deps;
    if (
      variant !== undefined &&
      !data.question.variants.some((v) => v.variantId === variant)
    ) {
      throw notFound();
    }
    const { breadcrumbs: incoming } = location.search as {
      breadcrumbs?: { label: string; mono?: boolean }[];
    };
    return { ...data, breadcrumbs: incoming ?? data.breadcrumbs };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.question.id} · ${loaderData?.shortTitle}`,
      },
    ],
  }),
});
