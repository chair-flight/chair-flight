import { createFileRoute, getRouteApi, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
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
import { cn } from "../../libs/ui/utils/cn";
import { useMultipleQuestionViewer } from "../-ui/hooks/use-multiple-question-viewer";
import type { FC } from "react";

const chapterRoute = getRouteApi(
  "/(public-question-bank-a320)/question-banks/a320/chapters/$chapter",
);

const Airbus320ChapterQuestionViewerPage: FC = () => {
  const chapterData = chapterRoute.useLoaderData();
  const params = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const viewer = useMultipleQuestionViewer(chapterData.visibleQuestions, {
    annexes: chapterData.annexes,
    chapterId: params.chapter,
    initialQuestionId: search.question,
    exit: () => {
      navigate({
        to: "/question-banks/a320/chapters/$chapter",
        params,
        search: { q: search.q, tags: search.tags },
      });
    },
  });

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <StudySessionHeader
        breadcrumbs={["A320", chapterData.title ?? params.chapter]}
        {...viewer.header}
      />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody {...viewer.tabs}>
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice {...viewer.currentQuestion} />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation {...viewer.explanation} />
            <QuestionLearningObjectivesTable {...viewer.learningObjectives} />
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
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation {...viewer.navigation} />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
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
  "/(public-question-bank-a320)/question-banks/a320/chapters/$chapter/question-viewer",
)({
  component: Airbus320ChapterQuestionViewerPage,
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
        to: "/question-banks/a320/chapters/$chapter",
        params: { chapter: params.chapter },
        search: deps,
        replace: true,
      });
    }

    return { title: loaderData.title, bankTitle: loaderData.bankTitle };
  },
  head: ({ loaderData, params }) => ({
    meta: [
      {
        title: `${loaderData?.title ?? params.chapter} · ${loaderData?.bankTitle} · Chair Flight`,
      },
    ],
  }),
});
