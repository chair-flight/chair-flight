import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { ContentNavigationForAtplA } from "../../../libs/ui/components/elements/content-navigation-for-atpl-a";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";
import type { AtplAContentNavigationSubjectId } from "../../../libs/ui/components/elements/content-navigation-for-atpl-a";

const getAtplSubjectsPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get("atpl-a");
    return {
      title: index.title,
      description: index.description,
      subjects: index.subjects.map((subject) => ({
        id: subject.id,
        title: subject.longName,
        numberOfQuestions: index.questions.filter(
          (question) => question.subjectId === subject.id,
        ).length,
      })),
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: { to: "/question-banks/atpl-a" as const },
        },
        { label: "Subjects" },
      ],
      omniSearch: {
        scope: "atpl-a",
      } satisfies StaticDataRouteOption["omniSearch"],
    };
  });

const AtplSubjectsPage: FC = () => {
  const { subjects, breadcrumbs } = Route.useLoaderData();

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
      <PublicHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <main
        data-scroll-reset
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
      >
        <section
          className={cn(
            "flex min-h-full shrink-0 flex-col justify-center overflow-hidden",
          )}
        >
          <div className="flex w-full flex-col gap-4 p-2 py-6 md:p-6">
            <h1
              className={cn(
                "m-0 text-center text-xs font-semibold tracking-widest",
                "text-muted uppercase max-md:sr-only",
              )}
            >
              Subjects
            </h1>
            <ContentNavigationForAtplA
              chapters={subjects.map((subject) => ({
                id: subject.id as AtplAContentNavigationSubjectId,
                label: subject.title,
                numberOfQuestions: subject.numberOfQuestions,
                to: {
                  to: "/question-banks/atpl-a/subjects/$subject",
                  params: { subject: subject.id },
                },
              }))}
            />
          </div>
        </section>
      </main>
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl-a)/question-banks/atpl-a/subjects/",
)({
  component: AtplSubjectsPage,
  loader: () => getAtplSubjectsPageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `Subjects · ${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: "/question-banks/atpl-a/subjects",
    }),
});
