import { createFileRoute, createLink } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { Button } from "../../../libs/ui/components/base/button";
import { PageBackground } from "../../../libs/ui/components/base/page-background";
import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageFooter } from "../../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../../libs/ui/components/base/page-header";
import { PageMain } from "../../../libs/ui/components/base/page-main";
import { ChaptersIcon } from "../../../libs/ui/components/icons/chapters-icon";
import { CreateNewTestIcon } from "../../../libs/ui/components/icons/create-new-test-icon";
import { MyTestsIcon } from "../../../libs/ui/components/icons/my-tests-icon";
import { GraphicAirplaneAirbus320Front } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-front";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import type { FC } from "react";

const ButtonLink = createLink(Button);

const getAirbus320HomePageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get("a320");
    return {
      shortTitle: index.shortTitle,
      subtitle: index.subtitle,
      title: index.title,
      description: index.description,
    };
  });

const Airbus320HomePage: FC = () => {
  const { shortTitle, subtitle } = Route.useLoaderData();

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader
        showGithubLink
        showThemeButton
        showOmniSearchButton
        breadcrumbs={[{ label: shortTitle }]}
        className="fixed inset-x-0 top-0 z-10"
      />
      <PageMain className="max-w-md justify-center gap-2">
        <div className="mb-4 flex flex-col items-center gap-4 text-center">
          <GraphicAirplaneAirbus320Front
            className={cn(
              "aspect-326/118 w-full text-accent",
              "**:stroke-[1.25px] **:[vector-effect:non-scaling-stroke]",
            )}
          />
          <h1 className="m-0 text-4xl font-bold tracking-tighter md:text-5xl">
            {shortTitle} <span className="text-brand">{subtitle}</span>
          </h1>
        </div>
        <ButtonLink
          to="/question-banks/$questionBank/tests/new"
          params={{ questionBank: "a320" }}
          variant="primary"
          size="large"
        >
          <CreateNewTestIcon size={20} />
          New test
        </ButtonLink>
        <div className="grid grid-cols-2 gap-2">
          <ButtonLink to="/question-banks/a320/chapters" size="large">
            <ChaptersIcon size={20} />
            Chapters
          </ButtonLink>
          <ButtonLink
            to="/question-banks/$questionBank/tests"
            params={{ questionBank: "a320" }}
            size="large"
          >
            <MyTestsIcon size={20} />
            Tests
          </ButtonLink>
        </div>
      </PageMain>
      <PageFooter
        links={[
          { to: "/", label: "Home" },
          { to: "/blog", label: "Blog" },
          { to: "/terms", label: "Terms" },
          { to: "/privacy", label: "Privacy" },
        ]}
      />
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-a320)/question-banks/a320/",
)({
  component: Airbus320HomePage,
  staticData: { omniSearch: { scope: "a320" } },
  loader: () => getAirbus320HomePageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: "/question-banks/a320",
    }),
});
