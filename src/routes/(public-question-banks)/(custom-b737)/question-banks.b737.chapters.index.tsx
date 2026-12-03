import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { ContentNavigationForB737 } from "../../../libs/ui/components/elements/content-navigation-for-b737";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";
import type { B737ContentNavigationChapterId } from "../../../libs/ui/components/elements/content-navigation-for-b737";

const getBoeing737ChaptersPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get("b737");
    return {
      title: index.title,
      description: index.description,
      chapters: index.chapters.map((chapter) => ({
        id: chapter.id,
        label: chapter.id,
        title: chapter.title,
        numberOfQuestions: index.questions.filter(
          (question) => question.chapterId === chapter.id,
        ).length,
      })),
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: { to: "/question-banks/b737" as const },
        },
        { label: "Chapters" },
      ],
      omniSearch: {
        scope: "b737",
      } satisfies StaticDataRouteOption["omniSearch"],
    };
  });

const Boeing737ChaptersPage: FC = () => {
  const { chapters, breadcrumbs } = Route.useLoaderData();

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
              Chapters
            </h1>
            <ContentNavigationForB737
              chapters={chapters.map((chapter) => ({
                id: chapter.id as B737ContentNavigationChapterId,
                label: chapter.title,
                numberOfQuestions: chapter.numberOfQuestions,
                to: {
                  to: "/question-banks/b737/chapters/$chapter",
                  params: { chapter: chapter.id },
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
  "/(public-question-banks)/(custom-b737)/question-banks/b737/chapters/",
)({
  component: Boeing737ChaptersPage,
  loader: () => getBoeing737ChaptersPageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `Chapters · ${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: "/question-banks/b737/chapters",
    }),
});
