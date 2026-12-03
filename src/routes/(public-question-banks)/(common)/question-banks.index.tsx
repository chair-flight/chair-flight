import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { CardWithOutline } from "../../../libs/ui/components/base/card-with-outline";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { Public } from "../../../libs/ui/components/containers/public";
import { GraphicAirplaneAirbus320Side } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-side";
import { GraphicAirplaneBoeing737Side } from "../../../libs/ui/components/outlines/graphic-airplane-boeing-737-side";
import { GraphicAirplaneCessna172Side } from "../../../libs/ui/components/outlines/graphic-airplane-cessna-172-side";
import { GraphicAirplaneTecnamP2006tSide } from "../../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import { buildPageHead } from "../../../libs/ui/utils/build-page-head";
import { cn } from "../../../libs/ui/utils/cn";
import type { FC } from "react";
import type { Breadcrumb } from "../../../libs/ui/components/base/breadcrumbs";

const KEYS = ["atpl_a", "ppl_a", "a320", "b737"] as const;

const OUTLINES = {
  atpl_a: GraphicAirplaneTecnamP2006tSide,
  ppl_a: GraphicAirplaneCessna172Side,
  a320: GraphicAirplaneAirbus320Side,
  b737: GraphicAirplaneBoeing737Side,
} as const;

const getQuestionBanksPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const indexes = await Promise.all(KEYS.map((n) => QuestionBanks.get(n)));
    const questionBanks = indexes.map((index, position) => ({
      name: KEYS[position],
      shortTitle: index.shortTitle,
      subtitle: index.subtitle,
      numberOfQuestions: index.questions.length,
    }));

    return { questionBanks };
  });

const QuestionBanksPage: FC = () => {
  const { questionBanks, breadcrumbs } = Route.useLoaderData();

  return (
    <Public background={PageBackground1}>
      <PublicHeader
        showBreadcrumbs
        showLogo
        showGithubLink
        showThemeButton
        showOmniSearchButton
        maxSize="6xl"
        breadcrumbs={breadcrumbs}
      />
      <Public.Main>
        <div
          className={cn(
            "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6",
            "sm:py-8",
          )}
        >
          <h1 className="m-0 text-center text-3xl font-semibold tracking-tight sm:text-4xl">
            Question Bank
          </h1>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {questionBanks.map((questionBank) => (
              <CardWithOutline
                key={questionBank.name}
                kind={questionBank.subtitle}
                title={questionBank.shortTitle}
                detail={`${questionBank.numberOfQuestions} questions`}
                outline={OUTLINES[questionBank.name]}
                link={{
                  to: `/question-banks/${questionBank.name}`,
                  preload: "intent",
                }}
              />
            ))}
          </div>
        </div>
      </Public.Main>
    </Public>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/",
)({
  component: QuestionBanksPage,
  loader: async () => {
    const data = await getQuestionBanksPageData();
    return {
      ...data,
      breadcrumbs: [{ label: "Question Banks" }] satisfies Breadcrumb[],
    };
  },
  head: () =>
    buildPageHead({
      title: "Chair Flight · Question Banks",
      path: "/question-banks",
    }),
});
