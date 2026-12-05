import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useEffect, useRef, useState } from "react";
import { z } from "zod/mini";
import { getLearningObjectiveQuestionCounts } from "../../../libs/core/question-bank/get-learning-objective-question-counts";
import { filterLearningObjectiveIds } from "../../../libs/core/search/filter-learning-objective-ids";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { Input } from "../../../libs/ui/components/base/input";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { LearningObjectivesTable } from "../../../libs/ui/components/elements/learning-objectives-table";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";

const getAtplLearningObjectivesPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const qb = await QuestionBanks.get("atpl-a");
    const { learningObjectives } = qb;
    if (learningObjectives.length === 0) throw notFound();
    const questionCounts = getLearningObjectiveQuestionCounts(
      qb,
      learningObjectives,
    );
    const items = learningObjectives
      .map(({ subject, ...item }) => ({
        ...item,
        numberOfQuestions: questionCounts[item.id] ?? null,
      }))
      .toSorted((a, b) => a.id.localeCompare(b.id));
    const { shortTitle, title, description } = qb;

    return {
      title,
      description,
      items,
      courses: qb.courses,
      breadcrumbs: [
        {
          label: shortTitle,
          link: {
            to: "/question-banks/atpl-a" as const,
          },
        },
        { label: "Learning Objectives" },
      ],
      omniSearch: {
        scope: "atpl-a",
      } satisfies StaticDataRouteOption["omniSearch"],
    };
  });

const AtplLearningObjectivesPage: FC = () => {
  const navigate = Route.useNavigate();
  const { q = "" } = Route.useSearch();
  const { items, courses, breadcrumbs } = Route.useLoaderData();
  const [draft, setDraft] = useState(q);
  const requestedSearch = useRef(q);

  const filteredItems = filterLearningObjectiveIds(items, q);

  useEffect(() => {
    if (q === requestedSearch.current) return;
    requestedSearch.current = q;
    setDraft(q);
  }, [q]);

  useEffect(() => {
    if (draft === q) return;
    const timeout = setTimeout(() => {
      requestedSearch.current = draft;
      navigate({
        replace: true,
        search: { q: draft === "" ? undefined : draft },
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [draft, q, navigate]);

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
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
          "overflow-hidden",
        )}
      >
        <div className="mx-auto flex h-full w-full max-w-6xl flex-col">
          <div className="flex-none p-3">
            <Input
              label="Search"
              hideLabel
              type="search"
              placeholder="Search Learning Objectives..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </div>
          <div className="min-h-0 flex-1 px-3 pb-3">
            <LearningObjectivesTable
              items={items}
              filterItems={filteredItems}
              highlight={q.replace(/parent:\S+/gi, "").trim()}
              courses={courses}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl-a)/question-banks/atpl-a/learning-objectives",
)({
  component: AtplLearningObjectivesPage,
  validateSearch: z.object({ q: z.optional(z.string()) }),
  loader: () => getAtplLearningObjectivesPageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `Learning objectives · ${loaderData?.title}`,
      description: loaderData?.description,
      path: "/question-banks/atpl-a/learning-objectives",
    }),
});
