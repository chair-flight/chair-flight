import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { keepUnique } from "../../../libs/base/arrays";
import { formatQuestionPreviewAsMarkdown } from "../../../libs/base/format-values";
import { searchQuestions } from "../../../libs/core/search/search-questions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { cacheUntilNextBuild } from "../../-utils/http-responses";

const getPplChapterData = createServerFn({ method: "GET" })
  .validator(z.object({ subject: z.string(), chapter: z.string() }))
  .handler(async ({ data }) => {
    const index = await QuestionBanks.get("ppl-a");
    const chapter = index.chapters.find(
      (c) => c.subject === data.subject && c.id.endsWith(`.${data.chapter}`),
    );
    if (!chapter) throw notFound();

    const questions = index.questions.filter((q) => q.chapterId === chapter.id);
    const allAnnexIds = questions.flatMap((q) => q.annexIds);
    const uniqueAnnexIds = keepUnique(allAnnexIds);
    const annexes = index.annexes.filter((a) => uniqueAnnexIds.includes(a.id));

    const learningObjectiveIds = keepUnique([
      chapter.id,
      ...questions.flatMap((q) => q.learningObjectiveIds),
    ]);
    const learningObjectives = learningObjectiveIds.map((id) => ({
      id,
      text: index.learningObjectivesMap.get(id)?.text ?? "",
      items: index.learningObjectivesMap.get(id)?.items ?? [],
      source: index.learningObjectivesMap.get(id)?.source ?? "",
    }));

    return cacheUntilNextBuild({
      id: chapter.id,
      title: chapter.title,
      bankTitle: index.title,
      questions,
      annexes,
      learningObjectives,
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: { to: "/question-banks/ppl-a" as const },
        },
        {
          label: "Subjects",
          link: { to: "/question-banks/ppl-a/subjects" as const },
        },
        {
          label: data.subject,
          mono: true,
          link: {
            to: "/question-banks/ppl-a/subjects/$subject" as const,
            params: { subject: data.subject },
          },
        },
        {
          label: chapter.id,
          mono: true,
        },
      ],
    });
  });

const QUESTIONS_CACHE: Record<
  string,
  {
    data: Awaited<ReturnType<typeof getPplChapterData>>;
    index: {
      id: string;
      tags: string[];
      variant: number;
      preview: string;
    }[];
  }
> = {};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-ppl-a)/question-banks/ppl-a/subjects/$subject/$chapter",
)({
  staticData: { omniSearch: { scope: "ppl-a" } },
  validateSearch: z.object({
    q: z.catch(z.optional(z.coerce.string()), undefined),
    tags: z.catch(z.optional(z.string()), undefined),
  }),
  loaderDeps: ({ search: { q, tags } }) => ({ q, tags }),
  loader: async ({ deps, params }) => {
    const isServer = import.meta.env.SSR;
    const key = `${params.subject}.${params.chapter}`;
    const cached = isServer ? undefined : QUESTIONS_CACHE[key];
    const data = cached?.data ?? (await getPplChapterData({ data: params }));

    QUESTIONS_CACHE[key] = {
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
      allQuestions: QUESTIONS_CACHE[key].index,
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
