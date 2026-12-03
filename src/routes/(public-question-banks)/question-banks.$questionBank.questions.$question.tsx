import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { z } from "zod/mini";
import { getQuestionAnnexIds } from "../../libs/core/question-bank/get-question-annex-ids";
import { getQuestionBankDb } from "../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../libs/schemas/content/question-bank-name";
import { Modal } from "../../libs/ui/components/base/modal";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionLearningObjectivesTable } from "../../libs/ui/components/base/question-learning-objectives-table";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionVariantCards } from "../../libs/ui/components/base/question-variant-cards";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { QuestionViewerHeader } from "../../libs/ui/components/base/question-viewer-header";
import { Public } from "../../libs/ui/components/containers/public";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { buildPageHead } from "../../libs/ui/utils/build-page-head";
import { cn } from "../../libs/ui/utils/cn";
import { useQuestionsViewer } from "../-hooks/use-questions-viewer";
import type { FC } from "react";

const paramsSchema = z.object({
  question: z.string(),
  questionBank: questionBankNameSchema,
});

type ParamsType = z.infer<typeof paramsSchema>;

const getQuestionPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const { questionBank } = data;

    const db = getQuestionBankDb();
    const index = await db.getQuestionBank(questionBank);
    const question = index.questionsMap.get(data.question);
    if (!question) throw notFound();

    const subject = index.subjectsMap.get(question.subjectId);
    const chapter = index.chaptersMap.get(question.chapterId);
    if (!subject || !chapter) throw notFound();

    const annexIds = getQuestionAnnexIds(question);
    const annexes = index.annexes.filter((a) => annexIds.includes(a.id));
    const learningObjectives = question.learningObjectiveIds.map((id) => ({
      id,
      text: index.learningObjectivesMap.get(id)?.text ?? "",
    }));

    return {
      shortTitle: index.shortTitle,
      questionViewer: {
        questionBank,
        contentChapter: questionBank === "ppl_a" ? subject.id : chapter.id,
        questions: [question],
        learningObjectives,
        annexes,
      },
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: {
            to: "/question-banks/$questionBank" as const,
            params: { questionBank },
          },
        },
        {
          label: "Questions",
          link: {
            to: "/question-banks/$questionBank/content" as const,
            params: { questionBank },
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
  const viewer = useQuestionsViewer(data, {
    enableInformation: true,
    enableNavigation: false,
    enableShuffling: true,
    enableLink: true,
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
    <Public.Main className="overflow-y-hidden!">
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
    </Public.Main>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/question-banks/$questionBank/questions/$question",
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
