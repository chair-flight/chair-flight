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
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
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
      <Outlet />
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank",
)({
  component: QuestionBankPage,
  loader: ({ params }) => getQuestionBankPageData({ data: params }),
});
