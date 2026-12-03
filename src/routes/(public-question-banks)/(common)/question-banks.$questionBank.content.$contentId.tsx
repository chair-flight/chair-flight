import {
  createFileRoute,
  notFound,
  Outlet,
  useLocation,
  useMatchRoute,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { z } from "zod/mini";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { questionBankNameSchema } from "../../../libs/schemas/content/question-bank-name";
import { Public } from "../../../libs/ui/components/containers/public";
import { useDisclose } from "../../../libs/ui/hooks/use-disclose";
import { cn } from "../../../libs/ui/utils/cn";
import { GLOBAL_EVENTS } from "../../../libs/ui/utils/global-events";
import { buildPageHead } from "../../-utils/build-page-head";
import type { ComponentProps, FC } from "react";
import type { PublicHeader } from "../../../libs/ui/components/base/public-header";

const TABS = [
  {
    id: "home",
    label: "Home",
    to: "/question-banks/$questionBank/content/$contentId",
  },
  {
    id: "questions",
    label: "Questions",
    to: "/question-banks/$questionBank/content/$contentId/questions",
  },
  {
    id: "learning-objectives",
    label: "Learning objectives",
    to: "/question-banks/$questionBank/content/$contentId/learning-objectives",
  },
] as const;

const paramsSchema = z.object({
  questionBank: questionBankNameSchema,
  contentId: z.string(),
});

const getContentPageData = createServerFn({ method: "GET" })
  .validator(paramsSchema)
  .handler(async ({ data }) => {
    const { questionBank, contentId } = data;
    const index = await QuestionBanks.get(questionBank);

    const subject = index.subjectsMap.get(contentId);
    const chapter = index.chaptersMap.get(contentId);
    if (!subject && !chapter && !index.learningObjectivesMap.has(contentId)) {
      throw notFound();
    }
    if (subject && index.id === "atpl_a") throw notFound();

    const title = subject?.shortName ?? chapter?.title ?? contentId;
    const label = title.length > 28 ? contentId : title;

    return {
      label,
      hasLearningObjectives: index.learningObjectivesMap.has(contentId),
      shortTitle: index.shortTitle,
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: {
            to: `/question-banks/${questionBank}` as const,
          },
        },
        ...(questionBank !== "ppl_a"
          ? [
              {
                label: questionBank === "atpl_a" ? "Subjects" : "Content",
                link: {
                  to: `/question-banks/${questionBank}/content` as const,
                },
              },
            ]
          : []),
        { label, mono: true },
      ],
    };
  });

const ContentLayoutPage: FC = () => {
  const data = Route.useLoaderData();
  const { questionBank, contentId } = Route.useParams();
  const matchRoute = useMatchRoute();
  const pathname = useLocation({ select: (location) => location.pathname });
  const hamburger = useDisclose();
  const { label } = data;

  const entries = TABS.filter(
    (tab) => tab.id !== "learning-objectives" || data.hasLearningObjectives,
  ).map((tab) => ({
    id: tab.id,
    label: tab.id === "home" ? label : tab.label,
    active: Boolean(
      matchRoute({ to: tab.to, params: { questionBank, contentId } }),
    ),
    link: {
      to: tab.to,
      params: { questionBank, contentId },
      activeOptions: { exact: true, includeSearch: false },
    },
  }));

  useEffect(() => {
    hamburger.close();
  }, [pathname, hamburger.close]);

  useEffect(() => {
    window.addEventListener(GLOBAL_EVENTS.hamburguerMenuOpen, hamburger.open);
    return () =>
      window.removeEventListener(
        GLOBAL_EVENTS.hamburguerMenuOpen,
        hamburger.open,
      );
  }, [hamburger.open]);

  return (
    <>
      <Public.Main className="overflow-hidden">
        <div
          className={cn(
            "group/content mx-auto flex min-h-0 w-full max-w-6xl flex-1",
            "has-data-content-question-viewer:max-w-none",
          )}
        >
          <Public.SidebarNav
            entries={entries}
            className="group-has-data-content-question-viewer/content:hidden"
          />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <Outlet />
          </div>
        </div>
      </Public.Main>
      <Public.HamburgerMenu
        open={hamburger.isOpen}
        entries={entries}
        onClose={hamburger.close}
      />
    </>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank/content/$contentId",
)({
  component: ContentLayoutPage,
  loader: async ({ params }) => {
    const data = await getContentPageData({
      data: paramsSchema.parse(params),
    });
    return {
      ...data,
      publicHeader: { showHamburgerMenu: true } satisfies ComponentProps<
        typeof PublicHeader
      >,
    };
  },
  head: ({ loaderData, params }) =>
    buildPageHead({
      title: `${params.contentId} · ${loaderData?.shortTitle}`,
    }),
});
