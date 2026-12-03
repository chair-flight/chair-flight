import {
  createFileRoute,
  notFound,
  Outlet,
  type StaticDataRouteOption,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/content/question-bank-name";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { Public } from "../../../libs/ui/components/containers/public";
import { QUESTION_BANK_BACKGROUNDS } from "../../../libs/ui/components/outlines/question-bank-backgrounds";
import { useMergedBreadcrumbs } from "../../-hooks/use-merged-breadcrumbs";
import { useMergedMatchData } from "../../-hooks/use-merged-match-data";
import type { PublicHeaderOptions } from "../../../libs/ui/components/base/public-header";

const getQuestionBankPageData = createServerFn({ method: "GET" })
  .validator(z.object({ questionBank: z.string() }))
  .handler(async ({ data }) => {
    const validation = questionBankNameSchema.safeParse(data.questionBank);
    if (validation.error) throw notFound();

    const qb = await QuestionBanks.get(validation.data);

    return {
      publicHeader: {
        showBreadcrumbs: true,
        showLogo: true,
        showThemeButton: true,
        showOmniSearchButton: true,
        maxSize: "6xl",
      },
      omniSearch: {
        scope: qb.id,
        index: [
          {
            section: qb.shortTitle,
            items: [
              { text: "Home", href: `/question-banks/${qb.id}` },
              {
                text: "Create a test",
                href: `/question-banks/${qb.id}/tests/new`,
              },
            ],
          },
        ],
      },
    } satisfies {
      publicHeader: PublicHeaderOptions;
      omniSearch: StaticDataRouteOption["omniSearch"];
    };
  });

const QuestionBankPage = () => {
  const headerOptions = useMergedMatchData<PublicHeaderOptions>("publicHeader");
  const breadcrumbs = useMergedBreadcrumbs();
  const { questionBank } = Route.useParams();
  const name = questionBankNameSchema.parse(questionBank);

  return (
    <Public background={QUESTION_BANK_BACKGROUNDS[name]}>
      <PublicHeader {...headerOptions} breadcrumbs={breadcrumbs} />
      <Outlet />
    </Public>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank",
)({
  component: QuestionBankPage,
  loader: ({ params }) => getQuestionBankPageData({ data: params }),
});
