import { createFileRoute, createLink } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { Button } from "../../../libs/ui/components/base/button";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { Public } from "../../../libs/ui/components/containers/public";
import { BookIcon } from "../../../libs/ui/components/icons/book-icon";
import { ClockIcon } from "../../../libs/ui/components/icons/clock-icon";
import { LearningObjectiveIcon } from "../../../libs/ui/components/icons/learning-objective-icon";
import { PlayIcon } from "../../../libs/ui/components/icons/play-icon";
import { GraphicAirplaneTecnamP2006tSide } from "../../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { PageBackground2 } from "../../../libs/ui/components/outlines/page-background-2";
import { buildPageHead } from "../../../libs/ui/utils/build-page-head";
import { cn } from "../../../libs/ui/utils/cn";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";

const QUESTION_BANK = "atpl_a";

const ButtonLink = createLink(Button);

const getAtplHomePageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get(QUESTION_BANK);
    return {
      shortTitle: index.shortTitle,
      subtitle: index.subtitle,
      title: index.title,
      description: index.description,
      breadcrumbs: [{ label: index.shortTitle }],
      omniSearch: {
        scope: QUESTION_BANK,
        index: [
          {
            section: index.shortTitle,
            items: [
              { text: "Home", href: `/question-banks/${QUESTION_BANK}` },
              {
                text: "Subjects",
                href: `/question-banks/${QUESTION_BANK}/content`,
              },
              {
                text: "Learning objectives",
                href: `/question-banks/${QUESTION_BANK}/learning-objectives`,
              },
              {
                text: "Create a test",
                href: `/question-banks/${QUESTION_BANK}/tests/new`,
              },
            ],
          },
        ],
      } satisfies StaticDataRouteOption["omniSearch"],
    };
  });

const AtplHomePage: FC = () => {
  const { shortTitle, subtitle, breadcrumbs } = Route.useLoaderData();

  return (
    <Public background={PageBackground2}>
      <PublicHeader
        maxSize="6xl"
        showBreadcrumbs
        showLogo
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <Public.Main>
        <div
          className={cn(
            "mx-auto flex w-full max-w-md flex-1 flex-col justify-center",
            "gap-2 p-2",
          )}
        >
          <div className="mb-4 flex flex-col items-center gap-4 text-center">
            <GraphicAirplaneTecnamP2006tSide
              className={cn(
                "aspect-1020/410 w-full text-accent",
                "**:stroke-[1.25px] **:[vector-effect:non-scaling-stroke]",
              )}
            />
            <h1 className="m-0 text-4xl font-bold tracking-tighter md:text-5xl">
              {shortTitle} <span className="text-brand">{subtitle}</span>
            </h1>
          </div>
          <ButtonLink
            to="/question-banks/$questionBank/tests/new"
            params={{ questionBank: QUESTION_BANK }}
            variant="primary"
            size="large"
          >
            <PlayIcon size={20} />
            New test
          </ButtonLink>
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink
              to="/question-banks/$questionBank/content"
              params={{ questionBank: QUESTION_BANK }}
              size="large"
            >
              <BookIcon size={20} />
              Subjects
            </ButtonLink>
            <ButtonLink
              to="/question-banks/$questionBank/tests"
              params={{ questionBank: QUESTION_BANK }}
              size="large"
            >
              <ClockIcon size={20} />
              Tests
            </ButtonLink>
          </div>
          <ButtonLink
            to="/question-banks/$questionBank/learning-objectives"
            params={{ questionBank: QUESTION_BANK }}
            size="large"
          >
            <LearningObjectiveIcon size={20} />
            Learning objectives
          </ButtonLink>
        </div>
      </Public.Main>
    </Public>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl_a)/question-banks/atpl_a/",
)({
  component: AtplHomePage,
  loader: () => getAtplHomePageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: `/question-banks/${QUESTION_BANK}`,
    }),
});
