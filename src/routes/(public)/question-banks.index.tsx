import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { CardWithOutline } from "../../libs/ui/components/base/card-with-outline";
import { PublicFooter } from "../../libs/ui/components/base/public-footer";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { GraphicAirplaneAirbus320Side } from "../../libs/ui/components/outlines/graphic-airplane-airbus-320-side";
import { GraphicAirplaneBoeing737Side } from "../../libs/ui/components/outlines/graphic-airplane-boeing-737-side";
import { GraphicAirplaneCessna172Side } from "../../libs/ui/components/outlines/graphic-airplane-cessna-172-side";
import { GraphicAirplaneTecnamP2006tSide } from "../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const KEYS = ["atpl-a", "ppl-a", "a320", "b737"] as const;

const OUTLINES = {
  "atpl-a": GraphicAirplaneTecnamP2006tSide,
  "ppl-a": GraphicAirplaneCessna172Side,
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
  const { questionBanks } = Route.useLoaderData();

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
        breadcrumbs={[{ label: "Question Banks" }]}
        className="fixed inset-x-0 top-0 z-10"
      />
      <main
        className={cn(
          "mx-auto grid w-full max-w-6xl flex-1 content-center gap-4",
          "grid-cols-1 px-4 py-6 sm:py-8 md:grid-cols-2",
        )}
      >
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

export const Route = createFileRoute("/(public)/question-banks/")({
  component: QuestionBanksPage,
  loader: () => getQuestionBanksPageData(),
  head: () =>
    buildPageHead({
      title: "Chair Flight · Question Banks",
      path: "/question-banks",
    }),
});
