import {
  createFileRoute,
  notFound,
  Outlet,
  type StaticDataRouteOption,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/mini";
import { getQuestionBankDb } from "../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../libs/schemas/content/question-bank-name";
import { Public } from "../../libs/ui/components/containers/public";
import { PublicHeader } from "../-components/public-header";

const getQuestionBankPageData = createServerFn({ method: "GET" })
  .validator(z.object({ questionBank: z.string() }))
  .handler(async ({ data }) => {
    const validation = questionBankNameSchema.safeParse(data.questionBank);
    if (validation.error) throw notFound();

    const db = await getQuestionBankDb();
    const qb = await db.getQuestionBank(validation.data);

    return {
      header: {
        showLogo: true,
        showThemeButton: true,
        showOmniSearchButton: true,
      },
      omniSearch: {
        scope: qb.id,
        index: [
          {
            section: qb.shortTitle,
            items: [
              { text: "Home", href: `/question-banks/${qb.id}` },
              {
                text: "Browse content",
                href: `/question-banks/${qb.id}/content`,
              },
              {
                text: "Create a test",
                href: `/question-banks/${qb.id}/tests/new`,
              },
            ],
          },
        ],
      },
    } satisfies StaticDataRouteOption;
  });

const QuestionBankPage = () => {
  return (
    <Public>
      <PublicHeader />
      <Outlet />
    </Public>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/question-banks/$questionBank",
)({
  component: QuestionBankPage,
  loader: ({ params }) => getQuestionBankPageData({ data: params }),
});
