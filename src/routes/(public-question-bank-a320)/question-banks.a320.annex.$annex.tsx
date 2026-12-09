import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod/mini";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { questionBankRawQuestionAnnexAnnotationSchema as annotationSchema } from "../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import type { FC } from "react";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";

const paramsSchema = z.object({
  annex: z.string(),
});

const getAnnexPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const qb = await QuestionBanks.get("a320");
    const annex = qb.annexes.find((i) => i.id === data.annex);
    if (!annex) throw notFound();

    return {
      href: annex.href,
      description: annex.description,
    };
  });

const AnnexPage: FC = () => {
  const annex = Route.useLoaderData();
  const search = Route.useSearch();
  const [drawings, setDrawings] = useState<Annotation[]>([]);

  return (
    <main className="h-dvh bg-canvas">
      <QuestionAnnexViewer
        className="size-full"
        href={annex.href}
        editable={search.editable}
        annotations={search.annotations}
        drawings={drawings}
        onDrawingsChange={setDrawings}
      />
    </main>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-a320)/question-banks/a320/annex/$annex",
)({
  component: AnnexPage,
  validateSearch: z.object({
    annotations: z.optional(z.array(annotationSchema)),
    editable: z.optional(z.boolean()),
  }),
  params: { parse: paramsSchema.parse },
  loader: ({ params }) =>
    getAnnexPageData({
      data: paramsSchema.parse(params),
    }),
  head: ({ params, loaderData }) => ({
    meta: [
      { title: `Annex · ${params.annex}` },
      { name: "description", content: loaderData?.description },
      ...(loaderData
        ? [
            {
              property: "og:image",
              content: new URL(loaderData.href, "https://www.chair-flight.com")
                .href,
            },
            {
              name: "twitter:image",
              content: new URL(loaderData.href, "https://www.chair-flight.com")
                .href,
            },
          ]
        : []),
    ],
  }),
});
