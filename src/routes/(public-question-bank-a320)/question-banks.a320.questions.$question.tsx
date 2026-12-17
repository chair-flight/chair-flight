import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { z } from "zod/mini";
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
import { cn } from "../../libs/ui/utils/cn";
import { useSingleQuestionViewer } from "../-ui/hooks/use-single-question-viewer";
import type { FC } from "react";

const paramsSchema = z.object({
  question: z.string(),
});

type ParamsType = z.infer<typeof paramsSchema>;

const getQuestionPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get("a320");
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
            to: `/question-banks/a320` as const,
          },
        },
        {
          label: "Questions",
          link: {
            to: `/question-banks/a320` as const,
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

  const viewer = useSingleQuestionViewer(data.question, {
    annexes: data.annexes,
    initialSeed: search.seed,
    initialVariant: search.variant,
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
        <QuestionViewerBody {...viewer.tabs}>
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice {...viewer.currentQuestion} />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation {...viewer.explanation} />
            <QuestionLearningObjectivesTable
              learningObjectives={data.learningObjectives}
            />
            {viewer.variantCards && (
              <>
                <h3
                  className={cn(
                    "m-0 text-xs font-semibold tracking-wider text-muted",
                    "uppercase",
                  )}
                >
                  Variants
                </h3>
                <QuestionVariantCards {...viewer.variantCards} />
              </>
            )}
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </PageMain>
      <Modal
        open={viewer.annexDialog.isOpen}
        onClose={viewer.annexDialog.close}
      >
        <QuestionAnnexViewer
          {...viewer.annexDialog.viewer}
          onClose={viewer.annexDialog.close}
        />
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-a320)/question-banks/a320/questions/$question",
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
