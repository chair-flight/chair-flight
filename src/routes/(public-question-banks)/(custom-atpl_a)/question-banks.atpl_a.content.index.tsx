import {
  createFileRoute,
  createLink,
  Link,
  useHydrated,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { z } from "zod/mini";
import { getChapterSelection } from "../../../libs/core/question-bank/get-chapter-selection";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { ButtonCard } from "../../../libs/ui/components/base/button-card";
import { ButtonChapterCard } from "../../../libs/ui/components/base/button-chapter-card";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { Public } from "../../../libs/ui/components/containers/public";
import { ChevronLeftIcon } from "../../../libs/ui/components/icons/chevron-left-icon";
import { GraphicAtplFlightScene } from "../../../libs/ui/components/outlines/graphic-atpl-flight-scene";
import { PageBackground2 } from "../../../libs/ui/components/outlines/page-background-2";
import { AtplAirLaw } from "../../../libs/ui/components/outlines/subject-atpl-010-air-law";
import { AtplAircraftGeneralKnowledge } from "../../../libs/ui/components/outlines/subject-atpl-021-aircraft-general-knowledge";
import { AtplInstruments } from "../../../libs/ui/components/outlines/subject-atpl-022-instruments";
import { AtplMassAndBalance } from "../../../libs/ui/components/outlines/subject-atpl-031-mass-and-balance";
import { AtplPerformance } from "../../../libs/ui/components/outlines/subject-atpl-032-performance";
import { AtplFlightPlanningAndMonitoring } from "../../../libs/ui/components/outlines/subject-atpl-033-flight-planning-and-monitoring";
import { AtplHumanPerformanceAndLimitations } from "../../../libs/ui/components/outlines/subject-atpl-040-human-performance-and-limitations";
import { AtplMeteorology } from "../../../libs/ui/components/outlines/subject-atpl-050-meteorology";
import { AtplGeneralNavigation } from "../../../libs/ui/components/outlines/subject-atpl-061-general-navigation";
import { AtplRadioNavigation } from "../../../libs/ui/components/outlines/subject-atpl-062-radio-navigation";
import { AtplOperationalProcedures } from "../../../libs/ui/components/outlines/subject-atpl-070-operational-procedures";
import { AtplPrinciplesOfFlight } from "../../../libs/ui/components/outlines/subject-atpl-081-principles-of-flight";
import { AtplCommunications } from "../../../libs/ui/components/outlines/subject-atpl-090-communications";
import { buildPageHead } from "../../../libs/ui/utils/build-page-head";
import { cn } from "../../../libs/ui/utils/cn";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";
import type { Breadcrumb } from "../../../libs/ui/components/base/breadcrumbs";

const QUESTION_BANK = "atpl_a";

const ButtonChapterCardLink = createLink(ButtonChapterCard);

const subjectMap: Record<
  string,
  {
    name: string;
    icon: FC<{ className?: string }>;
    side: "left" | "right";
    y: number;
    line: string;
  }
> = {
  "010": {
    name: "Air Law",
    icon: AtplAirLaw,
    side: "left",
    y: 60,
    line: "M300 60H316V574H338",
  },
  "021": {
    name: "Aircraft General",
    icon: AtplAircraftGeneralKnowledge,
    side: "left",
    y: 160,
    line: "M300 160H700",
  },
  "022": {
    name: "Instruments",
    icon: AtplInstruments,
    side: "left",
    y: 260,
    line: "M300 260H312V185H478",
  },
  "031": {
    name: "Mass & Balance",
    icon: AtplMassAndBalance,
    side: "left",
    y: 360,
    line: "M300 360H575V402",
  },
  "032": {
    name: "Performance",
    icon: AtplPerformance,
    side: "left",
    y: 460,
    line: "M300 460H430V582",
  },
  "033": {
    name: "Flight Planning",
    icon: AtplFlightPlanningAndMonitoring,
    side: "left",
    y: 560,
    line: "M300 560H308V178H322",
  },
  "040": {
    name: "Human Performance",
    icon: AtplHumanPerformanceAndLimitations,
    side: "left",
    y: 660,
    line: "M300 660H320V260H342",
  },
  "050": {
    name: "Meteorology",
    icon: AtplMeteorology,
    side: "right",
    y: 70,
    line: "M900 70H533",
  },
  "061": {
    name: "General Navigation",
    icon: AtplGeneralNavigation,
    side: "right",
    y: 185,
    line: "M900 185H752",
  },
  "062": {
    name: "Radio Navigation",
    icon: AtplRadioNavigation,
    side: "right",
    y: 300,
    line: "M900 300H878V644H848",
  },
  "070": {
    name: "Operational Procedures",
    icon: AtplOperationalProcedures,
    side: "right",
    y: 415,
    line: "M900 415H888V700H700V690",
  },
  "081": {
    name: "Principles of Flight",
    icon: AtplPrinciplesOfFlight,
    side: "right",
    y: 530,
    line: "M900 530H842",
  },
  "090": {
    name: "Communications",
    icon: AtplCommunications,
    side: "right",
    y: 645,
    line: "M900 645H868V710H436V520",
  },
};

const getAtplContentPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get(QUESTION_BANK);
    return {
      shortTitle: index.shortTitle,
      title: index.title,
      description: index.description,
      subjects: getChapterSelection(index),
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

const AtplContentPage: FC = () => {
  const { shortTitle, subjects } = Route.useLoaderData();
  const search = Route.useSearch();
  const hydrated = useHydrated();
  const selected = subjects.find(
    (subject) => hydrated && subject.id === search.subject,
  );
  const SelectedGraphic = selected && subjectMap[selected.id]?.icon;
  const breadcrumbs: Breadcrumb[] = [
    {
      label: shortTitle,
      link: { to: `/question-banks/${QUESTION_BANK}` },
    },
    {
      label: "Subjects",
      link: { to: "/question-banks/atpl_a/content" },
    },
    ...(selected ? [{ label: selected.id, mono: true }] : []),
  ];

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
        {selected ? (
          <div
            className={cn(
              "mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:py-8",
            )}
          >
            <Link
              to="/question-banks/atpl_a/content"
              className={cn(
                "flex items-center gap-1 self-start text-sm text-muted",
                "no-underline hover:text-accent",
              )}
            >
              <ChevronLeftIcon className="size-4" />
              All subjects
            </Link>
            <div className="flex items-center gap-4">
              {SelectedGraphic && (
                <SelectedGraphic className="size-24 flex-none text-accent" />
              )}
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-mono text-sm text-accent">
                  {selected.id}
                </span>
                <h1 className="m-0 text-2xl font-semibold sm:text-3xl">
                  {selected.title}
                </h1>
                <span className="text-sm text-muted">
                  {selected.numberOfQuestions} questions ·{" "}
                  {selected.chapters?.length} chapters
                </span>
              </div>
            </div>
            <ul
              className={cn(
                "m-0 grid list-none grid-cols-1 p-0",
                "md:grid-cols-2 md:gap-3",
              )}
            >
              {selected.chapters?.map((chapter) => (
                <ButtonCard
                  key={chapter.id}
                  label={chapter.id}
                  title={chapter.title}
                  subtitle={`${chapter.numberOfQuestions} ${
                    chapter.numberOfQuestions === 1 ? "question" : "questions"
                  }`}
                  link={{
                    to: "/question-banks/$questionBank/content/$contentId",
                    params: {
                      questionBank: QUESTION_BANK,
                      contentId: chapter.id,
                    },
                  }}
                />
              ))}
            </ul>
          </div>
        ) : (
          <section
            className={cn(
              "flex min-h-full shrink-0 flex-col justify-center overflow-hidden",
            )}
          >
            <div className="flex w-full flex-col gap-4 p-2 py-6 md:p-6">
              <h1
                className={cn(
                  "m-0 text-center text-xs font-semibold tracking-widest",
                  "text-muted uppercase",
                )}
              >
                Subjects
              </h1>
              <div
                className={cn(
                  "@container relative mx-auto w-full max-w-lg xl:aspect-5/3",
                  "xl:max-w-[min(88rem,max(70rem,calc((100dvh-8rem)*5/3)))]",
                )}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 1200 720"
                  className={cn(
                    "absolute inset-0 hidden size-full overflow-visible",
                    "text-accent xl:block",
                  )}
                >
                  <GraphicAtplFlightScene
                    x="300"
                    y="0"
                    width="600"
                    height="720"
                    className={cn(
                      "overflow-visible",
                      "text-[color-mix(in_srgb,var(--accent)_55%,var(--paper))]",
                    )}
                  />
                </svg>
                <ul
                  className={cn(
                    "m-0 flex list-none flex-col gap-2 p-0",
                    "xl:pointer-events-none xl:absolute xl:inset-0 xl:block",
                  )}
                >
                  {subjects.map((subject) => {
                    const { name, icon, side, y, line } =
                      subjectMap[subject.id];

                    return (
                      <li
                        key={subject.id}
                        className="group xl:absolute xl:inset-0"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 1200 720"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                          className={cn(
                            "absolute inset-0 hidden size-full text-accent xl:block",
                            "opacity-0 group-hover:opacity-100",
                            "group-has-focus-visible:opacity-100",
                          )}
                        >
                          <path
                            d={line}
                            pathLength="1"
                            className={cn(
                              "[stroke-dasharray:1] [stroke-dashoffset:1]",
                              "transition-[stroke-dashoffset] duration-300",
                              "group-hover:[stroke-dashoffset:0]",
                              "group-has-focus-visible:[stroke-dashoffset:0]",
                              "motion-reduce:transition-none",
                            )}
                          />
                          <GraphicAtplFlightScene
                            feature={subject.id}
                            x="300"
                            y="0"
                            width="600"
                            height="720"
                            strokeWidth="2.8"
                            className={cn(
                              "overflow-visible opacity-0 transition-opacity",
                              "duration-300 group-hover:opacity-100",
                              "group-hover:delay-300",
                              "group-has-focus-visible:opacity-100",
                              "[--scene-fill:color-mix(in_srgb,var(--accent)_20%,var(--paper))]",
                            )}
                          />
                        </svg>
                        <ButtonChapterCardLink
                          to="/question-banks/atpl_a/content"
                          search={{ subject: subject.id }}
                          icon={icon}
                          name={name}
                          chapterId={subject.id}
                          numberOfQuestions={subject.numberOfQuestions}
                          orientation={side}
                          style={{ "--y": `${y / 7.2}%` } as CSSProperties}
                          className={cn(
                            "xl:pointer-events-auto xl:absolute xl:top-(--y)",
                            "xl:w-1/4 xl:-translate-y-1/2",
                            side === "left" ? "xl:left-0" : "xl:right-0",
                          )}
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>
        )}
      </Public.Main>
    </Public>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-atpl_a)/question-banks/atpl_a/content/",
)({
  component: AtplContentPage,
  validateSearch: z.object({
    subject: z.catch(z.optional(z.string()), undefined),
  }),
  loader: () => getAtplContentPageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `Subjects · ${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: `/question-banks/${QUESTION_BANK}/content`,
    }),
});
