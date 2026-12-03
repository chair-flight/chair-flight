import { createFileRoute, createLink } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { Button } from "../../../libs/ui/components/base/button";
import { PublicFooter } from "../../../libs/ui/components/base/public-footer";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { CreateNewTestIcon } from "../../../libs/ui/components/icons/create-new-test-icon";
import { LearningObjectiveIcon } from "../../../libs/ui/components/icons/learning-objective-icon";
import { MyTestsIcon } from "../../../libs/ui/components/icons/my-tests-icon";
import { SubjectsIcon } from "../../../libs/ui/components/icons/subjects-icon";
import { GraphicAirplaneTecnamP2006tSide } from "../../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../../libs/ui/utils/cn";
import { buildPageHead } from "../../-utils/build-page-head";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";

const ButtonLink = createLink(Button);

const getAtplHomePageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get("atpl_a");
    return {
      shortTitle: index.shortTitle,
      subtitle: index.subtitle,
      title: index.title,
      description: index.description,
      omniSearch: {
        scope: "atpl_a",
      } satisfies StaticDataRouteOption["omniSearch"],
    };
  });

const AtplHomePage: FC = () => {
  const { shortTitle, subtitle } = Route.useLoaderData();

  return (
    <div className="isolate flex min-h-dvh flex-col pt-10">
      <PageBackground1
        className={cn(
          "pointer-events-none fixed inset-x-0 -inset-y-40 -z-1 w-full",
          "h-[calc(100%+20rem)]",
          "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
          "mask-[radial-gradient(ellipse_at_50%_48%,rgb(0_0_0/0.5)_13%,rgb(0_0_0/0.59)_30%,#000_58%)]",
        )}
      />
      <PublicHeader
        showGithubLink
        showThemeButton
        showOmniSearchButton
        breadcrumbs={[{ label: shortTitle }]}
        className="fixed inset-x-0 top-0 z-10"
      />
      <main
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
          params={{ questionBank: "atpl_a" }}
          variant="primary"
          size="large"
        >
          <CreateNewTestIcon size={20} />
          New test
        </ButtonLink>
        <div className="grid grid-cols-2 gap-2">
          <ButtonLink to="/question-banks/atpl_a/subjects" size="large">
            <SubjectsIcon size={20} />
            Subjects
          </ButtonLink>
          <ButtonLink
            to="/question-banks/$questionBank/tests"
            params={{ questionBank: "atpl_a" }}
            size="large"
          >
            <MyTestsIcon size={20} />
            Tests
          </ButtonLink>
        </div>
        <ButtonLink
          to="/question-banks/atpl_a/learning-objectives"
          size="large"
        >
          <LearningObjectiveIcon size={20} />
          Learning objectives
        </ButtonLink>
      </main>
      <PublicFooter
        links={[
          { to: "/", label: "Home" },
          { to: "/blog", label: "Blog" },
          { to: "/terms", label: "Terms" },
          { to: "/privacy", label: "Privacy" },
        ]}
      />
    </div>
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
      path: "/question-banks/atpl_a",
    }),
});
