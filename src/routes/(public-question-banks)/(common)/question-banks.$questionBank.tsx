import {
  createFileRoute,
  notFound,
  Outlet,
  type StaticDataRouteOption,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { PageBackground } from "../../../libs/ui/components/base/page-background";
import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageHeader } from "../../../libs/ui/components/base/page-header";
import { useMergedBreadcrumbs } from "../../-hooks/use-merged-breadcrumbs";

const getQuestionBankPageData = createServerFn({ method: "GET" })
  .validator(z.object({ questionBank: z.string() }))
  .handler(async ({ data }) => {
    const validation = questionBankNameSchema.safeParse(data.questionBank);
    if (validation.error) throw notFound();

    const qb = await QuestionBanks.get(validation.data);

    return {
      omniSearch: {
        scope: qb.id,
      },
    } satisfies {
      omniSearch: StaticDataRouteOption["omniSearch"];
    };
  });

const QuestionBankPage = () => {
  const breadcrumbs = useMergedBreadcrumbs();

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <PageHeader
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <Outlet />
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank",
)({
  component: QuestionBankPage,
  loader: ({ params }) => getQuestionBankPageData({ data: params }),
});
