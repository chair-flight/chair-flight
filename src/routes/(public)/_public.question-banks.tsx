import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { CardWithOutline } from "../../libs/ui/components/base/card-with-outline";
import { AirplaneAirbus320 } from "../../libs/ui/components/outlines/airplane-airbus-320";
import { AirplaneBoeing737 } from "../../libs/ui/components/outlines/airplane-boeing-737";
import { AirplaneCessna172 } from "../../libs/ui/components/outlines/airplane-cessna-172";
import { AirplaneTecnamP2006t } from "../../libs/ui/components/outlines/airplane-tecnam-p2006t";
import { buildPageHead } from "../../libs/ui/utils/build-page-head";
import { cn } from "../../libs/ui/utils/cn";
import type { FC } from "react";
import type { Breadcrumb } from "../../libs/ui/components/base/breadcrumbs";
import type { PublicHeaderOptions } from "../../libs/ui/components/base/public-header";

const KEYS = ["atpl_a", "ppl_a", "a320", "b737"] as const;

const OUTLINES = {
  atpl_a: { outline: AirplaneTecnamP2006t, position: "bottom-right" },
  ppl_a: { outline: AirplaneCessna172, position: "bottom-right" },
  a320: { outline: AirplaneAirbus320, position: "bottom" },
  b737: { outline: AirplaneBoeing737, position: "bottom" },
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
  const { questionBanks } = Route.useLoaderData();

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6",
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
            outline={OUTLINES[questionBank.name].outline}
            outlinePosition={OUTLINES[questionBank.name].position}
            link={{
              to: "/question-banks/$questionBank",
              params: { questionBank: questionBank.name },
              preload: "intent",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const Route = createFileRoute("/(public)/_public/question-banks")({
  component: QuestionBanksPage,
  loader: async () => {
    const data = await getQuestionBanksPageData();
    return {
      ...data,
      publicHeader: { showBreadcrumbs: true } satisfies PublicHeaderOptions,
      breadcrumbs: [{ label: "Question Banks" }] satisfies Breadcrumb[],
    };
  },
  head: () =>
    buildPageHead({
      title: "Chair Flight · Question Banks",
      path: "/question-banks",
    }),
});
