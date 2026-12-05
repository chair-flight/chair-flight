import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod/mini";
import { getQuestionAnnexHref } from "../../../libs/core/question-bank/get-question-annex-href";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { questionBankRawQuestionAnnexAnnotationSchema as annotationSchema } from "../../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";
import { QuestionAnnexViewer } from "../../../libs/ui/components/elements/question-annex-viewer";
import { buildPageHead } from "../../-utils/build-page-head";
import type { FC } from "react";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../../libs/schemas/question-bank-raw/question-bank-raw-question-annex-annotation";

const paramsSchema = z.object({
  annex: z.string(),
  questionBank: questionBankNameSchema,
});

const getAnnexPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const qb = await QuestionBanks.get(data.questionBank);
    const annex = qb.annexes.find((i) => i.id === data.annex);
    if (!annex) throw notFound();

    return {
      href: getQuestionAnnexHref(data.questionBank, annex),
      description: annex.description,
    };
  });

const AnnexPage: FC = () => {
  const annex = Route.useLoaderData();
  const search = Route.useSearch();
  const [drawings, setDrawings] = useState<Annotation[]>([]);

  return (
    <main className="grid min-h-0 flex-1 place-items-center bg-canvas">
      <QuestionAnnexViewer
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
  "/(public-question-banks)/(common)/question-banks/$questionBank/annex/$annex",
)({
  component: AnnexPage,
  validateSearch: z.object({
    annotations: z.optional(z.array(annotationSchema)),
    editable: z.optional(z.boolean()),
  }),
  loader: ({ params }) =>
    getAnnexPageData({
      data: paramsSchema.parse(params),
    }),
  head: ({ params, loaderData }) =>
    buildPageHead({
      title: `Annex · ${params.annex}`,
      image: loaderData?.href,
      description: loaderData?.description,
    }),
});
