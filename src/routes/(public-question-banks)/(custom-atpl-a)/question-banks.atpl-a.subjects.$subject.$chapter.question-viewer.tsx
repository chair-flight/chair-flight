import { createFileRoute, getRouteApi, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Modal } from "../../../libs/ui/components/base/modal";
import { QuestionExplanation } from "../../../libs/ui/components/base/question-explanation";
import { QuestionLearningObjectivesTable } from "../../../libs/ui/components/base/question-learning-objectives-table";
import { QuestionMultipleChoice } from "../../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../../libs/ui/components/base/question-navigation";
import { QuestionVariantCards } from "../../../libs/ui/components/base/question-variant-cards";
import { QuestionViewerBody } from "../../../libs/ui/components/base/question-viewer-body";
import { QuestionViewerHeader } from "../../../libs/ui/components/base/question-viewer-header";
import { QuestionAnnexViewer } from "../../../libs/ui/components/elements/question-annex-viewer";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
import { useQuestionsViewer } from "../../-hooks/use-questions-viewer";
import { buildPageHead } from "../../-utils/build-page-head";
import type { FC } from "react";

const searchSchema = z.object({
  q: z.catch(z.optional(z.coerce.string()), undefined),
  tags: z.catch(z.optional(z.string()), undefined),
  question: z.catch(z.optional(z.string()), undefined),
});

const chapterRoute = getRouteApi(
  "/(public-question-banks)/(custom-atpl-a)/question-banks/atpl-a/subjects/$subject/$chapter",
);

const AtplChapterQuestionViewerPage: FC = () => {
  const { id, visibleQuestions, annexes, learningObjectives } =
    chapterRoute.useLoaderData();
  const { subject, chapter } = Route.useParams();
  const { q, tags, question } = Route.useSearch();
  const navigate = Route.useNavigate();

  const visibleQuestionViewer = {
    questionBank: "atpl-a" as const,
    contentChapter: id,
    questions: visibleQuestions.map(({ question }) => question),
    learningObjectives,
    annexes,
  };

  const initialVariants = visibleQuestions.map(({ variant }) => variant);

  const exit = () => {
    navigate({
      to: "/question-banks/atpl-a/subjects/$subject/$chapter",
      params: { subject, chapter },
      search: { q, tags },
    });
  };

  const viewer = useQuestionsViewer(
    {
      questionViewer: visibleQuestionViewer,
      initialQuestionId: question ?? visibleQuestionViewer.questions[0].id,
      initialVariants,
    },
    {
      enableInformation: true,
      enableNavigation: true,
      enableShuffling: true,
      enableLink: true,
      enableOpenQuestion: true,
    },
  );

  return (
    <div
      className={cn(
        "relative isolate flex h-dvh flex-col overflow-hidden",
        "bg-canvas text-ink",
      )}
    >
      <PageBackground1
        className={cn(
          "pointer-events-none fixed inset-0 -z-10 size-full",
          "text-accent opacity-[0.24]",
        )}
      />
      <main
        data-scroll-reset
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div
          data-content-question-viewer
          className="flex min-h-0 flex-1 flex-col"
        >
          <QuestionViewerHeader {...viewer.viewerHeader} onExit={exit} />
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
              <QuestionViewerBody.Aside
                tab="navigation"
                title="Questions"
                compact
              >
                <QuestionNavigation {...viewer.navigation} />
              </QuestionViewerBody.Aside>
            </QuestionViewerBody>
          </div>
          <Modal {...viewer.annexModal}>
            <QuestionAnnexViewer {...viewer.annexViewer} />
          </Modal>
        </div>
      </main>
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl-a)/question-banks/atpl-a/subjects/$subject/$chapter/question-viewer",
)({
  component: AtplChapterQuestionViewerPage,
  validateSearch: searchSchema,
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
  head: ({ loaderData, params }) =>
    buildPageHead({
      title: `${loaderData?.title ?? loaderData?.id} · ${loaderData?.bankTitle} · Chair Flight`,
      path: `/question-banks/atpl-a/subjects/${params.subject}/${params.chapter}/question-viewer`,
    }),
});
