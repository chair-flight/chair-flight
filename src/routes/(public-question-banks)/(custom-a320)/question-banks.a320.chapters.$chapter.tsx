import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { keepUnique } from "../../../libs/base/arrays";
import { formatQuestionPreviewAsMarkdown } from "../../../libs/base/format-values";
import { searchQuestions } from "../../../libs/core/search/search-questions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { cacheUntilNextBuild } from "../../-utils/http-responses";

const getAirbus320ChapterData = createServerFn({ method: "GET" })
  .validator(z.object({ chapter: z.string() }))
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get("a320");
    const chapter = index.chaptersMap.get(data.chapter);
    if (!chapter) throw notFound();

    const questions = index.questions.filter((q) => q.chapterId === chapter.id);
    const allAnnexIds = questions.flatMap((q) => q.annexIds);
    const uniqueAnnexIds = keepUnique(allAnnexIds);
    const annexes = index.annexes.filter((a) => uniqueAnnexIds.includes(a.id));

    return cacheUntilNextBuild({
      title: chapter.title,
      bankTitle: index.title,
      questions,
      annexes,
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: { to: "/question-banks/a320" as const },
        },
        {
          label: "Chapters",
          link: { to: "/question-banks/a320/chapters" as const },
        },
        {
          label: chapter.title,
          mono: true,
        },
      ],
    });
  });

const QUESTIONS_CACHE: Record<
  string,
  {
    data: Awaited<ReturnType<typeof getAirbus320ChapterData>>;
    index: {
      id: string;
      tags: string[];
      variant: number;
      preview: string;
    }[];
  }
> = {};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-a320)/question-banks/a320/chapters/$chapter",
)({
  staticData: { omniSearch: { scope: "a320" } },
  validateSearch: z.object({
    q: z.catch(z.optional(z.coerce.string()), undefined),
    tags: z.catch(z.optional(z.string()), undefined),
  }),
  loaderDeps: ({ search: { q, tags } }) => ({ q, tags }),
  loader: async ({ deps, params }) => {
    const isServer = import.meta.env.SSR;
    const cached = isServer ? undefined : QUESTIONS_CACHE[params.chapter];
    const data =
      cached?.data ?? (await getAirbus320ChapterData({ data: params }));

    QUESTIONS_CACHE[params.chapter] = {
      data: data,
      index:
        cached?.index ??
        data.questions.flatMap((question) =>
          question.variants.map((variant) => ({
            id: question.id,
            tags: question.tags,
            variant: variant.variantId,
            preview: formatQuestionPreviewAsMarkdown({
              question: variant.question,
              answer: variant.options
                .filter((o) => o.correct)
                .map((o) => o.text)
                .join(" / "),
            }),
          })),
        ),
    };

    const { items: matches } = searchQuestions({
      allQuestions: QUESTIONS_CACHE[params.chapter].index,
      tags: deps.tags?.split(/[\s,]+/).filter(Boolean) ?? [],
      query: deps.q ?? "",
      limit: Infinity,
    });

    // Chapter order, each question shown as its best matching variant.
    const visibleQuestions = data.questions.flatMap((question) => {
      const match = matches.find((entry) => entry.id === question.id);
      return match ? [{ question, variant: match.variant }] : [];
    });

    return { ...data, visibleQuestions };
  },
});
