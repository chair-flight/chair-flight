import {
  createFileRoute,
  createLink,
  getRouteApi,
  linkOptions,
} from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { z } from "zod/mini";
import { Button } from "../../../libs/ui/components/base/button";
import { ButtonIcon } from "../../../libs/ui/components/base/button-icon";
import { Checkbox } from "../../../libs/ui/components/base/checkbox";
import { HamburgerMenu } from "../../../libs/ui/components/base/hamburger-menu";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { TextInput } from "../../../libs/ui/components/base/text-input";
import { QuestionsTable } from "../../../libs/ui/components/elements/questions-table";
import { MoreIcon } from "../../../libs/ui/components/icons/more-icon";
import { PracticeQuestionsIcon } from "../../../libs/ui/components/icons/practice-questions-icon";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { useDisclose } from "../../../libs/ui/hooks/use-disclose";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import type { FC } from "react";

const ButtonLink = createLink(Button);

const ALL_FILTERS = "all";

const TAG_FILTERS = [
  { tag: "has-annex", label: "Annexes" },
  { tag: "has-explanation", label: "Explanations" },
  { tag: "has-variants", label: "Variants" },
];

const chapterRoute = getRouteApi(
  "/(public-question-banks)/(custom-atpl_a)/question-banks/atpl_a/subjects/$subject/$chapter",
);

const AtplChapterPage: FC = () => {
  const data = chapterRoute.useLoaderData();
  const { selectedTags, filterPills } = Route.useLoaderData();
  const { subject, chapter } = Route.useParams();
  const menu = useDisclose();
  const showAnswers = useDisclose(false);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryInput = useRef<HTMLInputElement>(null);

  const tagFilters = TAG_FILTERS.map((filter) => ({
    ...filter,
    count: data.questions.filter((question) =>
      question.tags.includes(filter.tag),
    ).length,
  }));

  const toggleTag = (value: string) => {
    navigate({
      search: (previous) => {
        const selected = previous.tags?.split(/[\s,]+/) ?? [];
        const tags = TAG_FILTERS.map(({ tag }) => tag).filter(
          (tag) => selected.includes(tag) !== (tag === value),
        );
        return { ...previous, tags: tags.join(" ") || undefined };
      },
      replace: true,
    });
  };

  const removeFilter = (id: string) => {
    if (id !== ALL_FILTERS) return toggleTag(id);
    navigate({
      search: (previous) => ({ ...previous, tags: undefined }),
      replace: true,
    });
  };

  useEffect(() => {
    const input = queryInput.current;
    if (!input || input === document.activeElement) return;
    input.value = search.q ?? "";
  }, [search.q]);

  return (
    <div
      className={cn(
        "relative isolate flex h-dvh flex-col overflow-hidden pt-10",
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
        className="fixed inset-x-0 top-0 z-10 will-change-transform"
      />
      <main
        data-scroll-reset
        className="flex min-h-0 flex-1 flex-col overflow-hidden p-2 sm:p-6 lg:px-4"
      >
        <div
          className={cn(
            "mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col",
            "gap-2 sm:gap-3",
          )}
        >
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-2",
              "max-md:sr-only",
            )}
          >
            <h1 className="m-0 flex min-w-0 items-baseline gap-2 text-2xl font-bold">
              <span className="mr-1">{data.id}</span>
              <span title={data.title} className="truncate">
                {data.title}
              </span>
              <span className="text-sm font-normal text-muted">Questions</span>
            </h1>
            <div className="hidden gap-2 md:flex">
              <ButtonLink
                to="/question-banks/atpl_a/subjects/$subject/$chapter/question-viewer"
                params={{ subject, chapter }}
                search={search}
                disabled={data.questions.length === 0}
              >
                <PracticeQuestionsIcon size={12} />
                Practice questions
              </ButtonLink>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <TextInput
                label="Filter questions"
                type="search"
                placeholder="Filter questions"
                ref={queryInput}
                defaultValue={search.q ?? ""}
                tags={filterPills}
                onChange={(event) => {
                  const { value } = event.target;
                  navigate({
                    search: (previous) => ({
                      ...previous,
                      q: value || undefined,
                    }),
                    replace: true,
                  });
                }}
                onTagClick={removeFilter}
                onTagCrossClick={removeFilter}
              />
            </div>
            <ButtonIcon
              label="Question actions"
              variant="default"
              className="md:hidden"
              aria-expanded={menu.isOpen}
              onClick={menu.open}
            >
              <MoreIcon />
            </ButtonIcon>
          </div>
          <div className="hidden flex-wrap items-center gap-x-5 gap-y-2 px-1 text-[13px] md:flex">
            <fieldset className="contents">
              <legend className="sr-only">Show only questions with</legend>
              {tagFilters.map(({ tag, label, count }) => {
                const active = selectedTags.includes(tag);
                return (
                  <label
                    key={tag}
                    className={cn(
                      "flex cursor-pointer items-center gap-2",
                      "has-disabled:cursor-default has-disabled:opacity-50",
                    )}
                  >
                    <Checkbox
                      checked={active}
                      disabled={count === 0 && !active}
                      onChange={() => toggleTag(tag)}
                      className="disabled:cursor-default"
                    />
                    with {label.toLowerCase()}
                    <span className="text-xs text-muted tabular-nums">
                      {count}
                    </span>
                  </label>
                );
              })}
            </fieldset>
            <span aria-hidden className="h-4 w-px bg-rule-strong" />
            <label className="flex cursor-pointer items-center gap-2">
              <Checkbox
                checked={showAnswers.isOpen}
                onChange={showAnswers.toggle}
              />
              show answers
            </label>
          </div>
          <div className="min-h-0 flex-1">
            <QuestionsTable
              items={data.visibleQuestions.map(({ question, variant }) => ({
                id: question.id,
                question: question.previews[variant - 1]?.question ?? "",
                answer: question.previews[variant - 1]?.answer ?? "",
                numberOfVariants: question.numberOfVariants,
                link: linkOptions({
                  to: "/question-banks/atpl_a/subjects/$subject/$chapter/question-viewer",
                  params: { subject, chapter },
                  search: {
                    ...search,
                    question: question.id,
                  },
                }),
              }))}
              highlight={search.q?.replace(/\S+:\S+/g, "")}
              showAnswers={showAnswers.isOpen}
            />
          </div>
        </div>
      </main>
      <HamburgerMenu
        open={menu.isOpen}
        onClose={menu.close}
        entries={[
          {
            type: "link",
            label: "Practice questions",
            icon: PracticeQuestionsIcon,
            link: {
              to: "/question-banks/atpl_a/subjects/$subject/$chapter/question-viewer",
              params: { subject, chapter },
              search: search,
            },
            disabled: data.visibleQuestions.length === 0,
          },
          { type: "divider" },
          ...tagFilters.map(({ tag, label, count }) => ({
            type: "checkbox" as const,
            label: `Show questions with ${label.toLowerCase()} (${count})`,
            checked: selectedTags.includes(tag),
            disabled: count === 0 && !selectedTags.includes(tag),
            onChange: () => toggleTag(tag),
          })),
          {
            type: "checkbox",
            label: "Show answers",
            checked: showAnswers.isOpen,
            onChange: showAnswers.toggle,
          },
        ]}
      />
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl_a)/question-banks/atpl_a/subjects/$subject/$chapter/",
)({
  component: AtplChapterPage,
  validateSearch: z.object({
    q: z.catch(z.optional(z.coerce.string()), undefined),
    tags: z.catch(z.optional(z.string()), undefined),
  }),
  shouldReload: false,
  loaderDeps: ({ search }) => search,
  remountDeps: ({ params }) => params,
  loader: async ({ deps, parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise;
    if (!loaderData) throw new Error("Missing loader data");
    const selectedTags = deps.tags?.split(/[\s,]+/) ?? [];
    const active = TAG_FILTERS.filter(({ tag }) => selectedTags.includes(tag));
    const pills = active.map(({ tag, label }) => ({
      id: tag,
      label: `with ${label.toLowerCase()}`,
      className: "md:hidden",
    }));
    const filterPills =
      active.length > 1
        ? [
            {
              id: ALL_FILTERS,
              label: `${active.length} filters`,
              className: "md:hidden",
            },
          ]
        : pills;
    const { id, title, bankTitle } = loaderData;
    return { id, title, bankTitle, selectedTags, filterPills };
  },
  head: ({ loaderData, params }) =>
    buildPageHead({
      title: `${loaderData?.title ?? loaderData?.id} · ${loaderData?.bankTitle} · Chair Flight`,
      path: `/question-banks/atpl_a/subjects/${params.subject}/${params.chapter}`,
    }),
});
