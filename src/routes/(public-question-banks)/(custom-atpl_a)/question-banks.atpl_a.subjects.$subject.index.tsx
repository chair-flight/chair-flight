import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { getAtplASubjectIcon } from "../../../libs/ui/components/elements/content-navigation-for-atpl-a";
import { ChevronLeftIcon } from "../../../libs/ui/components/icons/chevron-left-icon";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import { cacheUntilNextBuild } from "../../-utils/http-responses";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";

const getAtplSubjectPageData = createServerFn({ method: "GET" })
  .validator(z.object({ subject: z.string() }))
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get("atpl_a");
    const subject = index.subjectsMap.get(data.subject);
    if (!subject) throw notFound();

    const chapters = index.chapters
      .filter((chapter) => chapter.subject === subject.id)
      .map((chapter) => ({
        id: chapter.id,
        param: chapter.id.split(".")[1],
        title: chapter.title,
        numberOfQuestions: index.questions.filter(
          (question) => question.chapterId === chapter.id,
        ).length,
      }))
      .filter((chapter) => chapter.numberOfQuestions > 0)
      .toSorted((a, b) => a.id.localeCompare(b.id));

    return cacheUntilNextBuild({
      id: subject.id,
      title: subject.longName,
      bankTitle: index.title,
      numberOfQuestions: chapters.reduce(
        (total, chapter) => total + chapter.numberOfQuestions,
        0,
      ),
      chapters,
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: { to: "/question-banks/atpl_a" as const },
        },
        {
          label: "Subjects",
          link: { to: "/question-banks/atpl_a/subjects" as const },
        },
        { label: subject.id, mono: true },
      ],
      omniSearch: {
        scope: "atpl_a",
      } satisfies StaticDataRouteOption["omniSearch"],
    });
  });

const AtplSubjectPage: FC = () => {
  const data = Route.useLoaderData();
  const SubjectGraphic = getAtplASubjectIcon(data.id);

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
        breadcrumbs={data.breadcrumbs}
      />
      <main
        data-scroll-reset
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:py-8",
          )}
        >
          <Link
            to="/question-banks/atpl_a/subjects"
            className={cn(
              "flex items-center gap-1 self-start text-sm text-muted",
              "no-underline hover:text-accent",
            )}
          >
            <ChevronLeftIcon className="size-4" />
            All subjects
          </Link>
          <div className="flex items-center gap-4">
            {SubjectGraphic && (
              <SubjectGraphic className="size-24 flex-none text-accent" />
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-mono text-sm text-accent">{data.id}</span>
              <h1 className="m-0 text-2xl font-semibold sm:text-3xl">
                {data.title}
              </h1>
              <span className="text-sm text-muted">
                {data.numberOfQuestions} questions · {data.chapters.length}{" "}
                chapters
              </span>
            </div>
          </div>
          <ul
            className={cn(
              "m-0 grid list-none grid-cols-1 p-0",
              "md:grid-cols-2 md:gap-3",
            )}
          >
            {data.chapters.map((chapter) => (
              <li
                key={chapter.id}
                className={cn(
                  "relative flex items-center gap-4 rounded-xl border border-rule",
                  "bg-paper/80 p-4 backdrop-blur-sm outline-1 -outline-offset-1",
                  "outline-transparent hover:outline-accent",
                  "max-md:rounded-none max-md:border-t-0 max-md:first:rounded-t-xl",
                  "max-md:first:border-t max-md:last:rounded-b-xl",
                )}
              >
                <span className="font-mono text-xs text-accent tabular-nums">
                  {chapter.id}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link
                    to="/question-banks/atpl_a/subjects/$subject/$chapter"
                    params={{ subject: data.id, chapter: chapter.param }}
                    className={cn(
                      "truncate text-sm font-semibold text-ink no-underline",
                      "after:absolute after:inset-0 after:content-['']",
                    )}
                  >
                    {chapter.title}
                  </Link>
                  <span className="text-xs text-muted">
                    {chapter.numberOfQuestions}{" "}
                    {chapter.numberOfQuestions === 1 ? "question" : "questions"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl_a)/question-banks/atpl_a/subjects/$subject/",
)({
  component: AtplSubjectPage,
  remountDeps: ({ params }) => params,
  loader: ({ params }) => getAtplSubjectPageData({ data: params }),
  head: ({ loaderData, params }) =>
    buildPageHead({
      title: `${loaderData?.title ?? params.subject} · ${loaderData?.bankTitle} · Chair Flight`,
      path: `/question-banks/atpl_a/subjects/${params.subject}`,
    }),
});
