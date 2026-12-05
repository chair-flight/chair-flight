import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { getQuestionAnnexIds } from "../../libs/core/question-bank/get-question-annex-ids";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { Modal } from "../../libs/ui/components/base/modal";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionVariantCards } from "../../libs/ui/components/base/question-variant-cards";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { QuestionViewerHeader } from "../../libs/ui/components/base/question-viewer-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import { useQuestionsViewer } from "../-hooks/use-questions-viewer";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const getQuestionReviewData = createServerFn({ method: "GET" })
  .validator(z.object({ questionIds: z.array(z.string()) }))
  .handler(async ({ data }) => {
    if (!import.meta.env.DEV) throw notFound();
    const indexes = await Promise.all(
      (["atpl-a", "b737", "a320", "ppl-a"] as const).map(
        async (questionBank) => {
          const index = await QuestionBanks.get(questionBank);
          return { questionBank, index };
        },
      ),
    );
    const entries = data.questionIds.map((questionId) => {
      const match = indexes.find(({ index }) =>
        index.questionsMap.has(questionId),
      );
      return { questionId, match };
    });
    const found = entries.flatMap(({ questionId, match }) => {
      if (!match) return [];
      const question = match.index.questionsMap.get(questionId);
      if (!question) return [];
      return {
        question,
        id: question.id,
        annexes: match.index.annexes.filter((annex) =>
          getQuestionAnnexIds(question).includes(annex.id),
        ),
        details: [
          `**Bank:** ${match.questionBank}`,
          `**Chapter:** ${question.chapterId}`,
          `**Learning objectives:** ${question.learningObjectiveIds.join(", ") || "none"}`,
        ].join("  \n"),
      };
    });
    const firstMatch = entries.find(({ match }) => match)?.match;
    return {
      questionBank: firstMatch?.questionBank ?? ("atpl-a" as const),
      questions: found,
      missing: entries
        .filter(({ match }) => !match)
        .map(({ questionId }) => questionId),
    };
  });

const AdminQuestionReviewPage: FC = () => {
  const { questionBank, questions, missing } = Route.useLoaderData();

  const questionViewer = {
    questionBank,
    contentChapter: questions[0]?.question.chapterId ?? "",
    questions: questions.map((item) => item.question),
    learningObjectives: [],
    annexes: questions.flatMap((item) => item.annexes),
  };

  const viewer = useQuestionsViewer(
    { questionViewer },
    { enableInformation: true, enableNavigation: true, enableShuffling: true },
  );
  const details = questions[viewer.questionIndex]?.details ?? "";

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
          "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
        )}
      />
      <PublicHeader
        showThemeButton
        breadcrumbs={[{ label: "Admin" }, { label: "Question review" }]}
      />
      <main
        data-scroll-reset
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
          "overflow-y-hidden!",
        )}
      >
        {questions.length === 0 ? (
          <p className="m-0 p-12 text-center text-sm text-muted">
            No questions to review. Pass ?questions=QABCD,QEFGH.
            {missing.length > 0 && ` Not found: ${missing.join(", ")}.`}
          </p>
        ) : (
          <div className="flex h-full min-h-0 flex-col">
            <QuestionViewerHeader {...viewer.viewerHeader} />
            <div className="min-h-0 flex-1">
              <QuestionViewerBody {...viewer.viewerBody}>
                <QuestionViewerBody.Main>
                  <QuestionMultipleChoice {...viewer.questionMultipleChoice} />
                </QuestionViewerBody.Main>
                <QuestionViewerBody.Aside tab="info" title="Explanation">
                  <QuestionExplanation {...viewer.questionExplanation} />
                  <Markdown>{details}</Markdown>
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
        )}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/(admin)/admin/question-review")({
  component: AdminQuestionReviewPage,
  validateSearch: z.object({
    questions: z.catch(z.optional(z.string()), undefined),
  }),
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  loaderDeps: ({ search }) => ({ questions: search.questions }),
  loader: ({ deps }) => {
    const questionIds = (deps.questions ?? "")
      .split(",")
      .map((questionId) => questionId.trim())
      .filter(Boolean);
    return getQuestionReviewData({ data: { questionIds } });
  },
  head: () =>
    buildPageHead({
      title: "Question review · Chair Flight",
      path: "/admin/question-review",
    }),
});
