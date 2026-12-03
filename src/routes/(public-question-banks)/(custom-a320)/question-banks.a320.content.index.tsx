import { createFileRoute, createLink } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { getChapterSelection } from "../../../libs/core/question-bank/get-chapter-selection";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { ButtonChapterCard } from "../../../libs/ui/components/base/button-chapter-card";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { Public } from "../../../libs/ui/components/containers/public";
import { A320AirConditioningPressurisationAndVentilation } from "../../../libs/ui/components/outlines/chapter-a320-01-air-conditioning-pressurisation-and-ventilation";
import { A320AutomaticFlight } from "../../../libs/ui/components/outlines/chapter-a320-02-automatic-flight";
import { A320Communications } from "../../../libs/ui/components/outlines/chapter-a320-03-communications";
import { A320Electrical } from "../../../libs/ui/components/outlines/chapter-a320-04-electrical";
import { A320Equipment } from "../../../libs/ui/components/outlines/chapter-a320-05-equipment";
import { A320FireProtection } from "../../../libs/ui/components/outlines/chapter-a320-06-fire-protection";
import { A320FlightControls } from "../../../libs/ui/components/outlines/chapter-a320-07-flight-controls";
import { A320Fuel } from "../../../libs/ui/components/outlines/chapter-a320-08-fuel";
import { A320Hydraulics } from "../../../libs/ui/components/outlines/chapter-a320-09-hydraulics";
import { A320IceAndRainProtection } from "../../../libs/ui/components/outlines/chapter-a320-10-ice-and-rain-protection";
import { A320Indications } from "../../../libs/ui/components/outlines/chapter-a320-11-indications";
import { A320LandingGear } from "../../../libs/ui/components/outlines/chapter-a320-12-landing-gear";
import { A320Lights } from "../../../libs/ui/components/outlines/chapter-a320-13-lights";
import { A320Navigation } from "../../../libs/ui/components/outlines/chapter-a320-14-navigation";
import { A320Oxygen } from "../../../libs/ui/components/outlines/chapter-a320-15-oxygen";
import { A320Pneumatics } from "../../../libs/ui/components/outlines/chapter-a320-16-pneumatics";
import { A320Apu } from "../../../libs/ui/components/outlines/chapter-a320-17-apu";
import { A320Doors } from "../../../libs/ui/components/outlines/chapter-a320-18-doors";
import { A320PowerPlant } from "../../../libs/ui/components/outlines/chapter-a320-19-power-plant";
import { GraphicAirplaneAirbus320Top } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-top";
import { PageBackground4 } from "../../../libs/ui/components/outlines/page-background-4";
import { buildPageHead } from "../../../libs/ui/utils/build-page-head";
import { cn } from "../../../libs/ui/utils/cn";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

const QUESTION_BANK = "a320";

const ButtonChapterCardLink = createLink(ButtonChapterCard);

const chapterIcons: Record<string, FC<{ className?: string }>> = {
  "01": A320AirConditioningPressurisationAndVentilation,
  "02": A320AutomaticFlight,
  "03": A320Communications,
  "04": A320Electrical,
  "05": A320Equipment,
  "06": A320FireProtection,
  "07": A320FlightControls,
  "08": A320Fuel,
  "09": A320Hydraulics,
  "10": A320IceAndRainProtection,
  "11": A320Indications,
  "12": A320LandingGear,
  "13": A320Lights,
  "14": A320Navigation,
  "15": A320Oxygen,
  "16": A320Pneumatics,
  "17": A320Apu,
  "18": A320Doors,
  "19": A320PowerPlant,
};

const aircraftParts = {
  engine:
    "M43 105q1-3 9-3t9 3l.8 12q.4 10-3.1 16l-4.1 6.5h-5.3l-4-7Q42 124 43 105Z",
  inlet: "M43 105q1-3 9-3t9 3l.2 6q-9-2-18.4 0Z",
  apu: "M0 311h9L5.8 323.7Q2.7 336 0 338.3Z",
  windows:
    "M1 13l5 1.5 2.6 4-7.6-2ZM7.6 15.3l3.3 2.5 2.3 5-3.6-3.5ZM12.4 20.3l1.8 2.5 1.2 4.8-2.1-3.5Z",
  radome: "M0 .4c4 0 8 4.6 11 11.6H0Z",
  equipmentBay: "M0 38h9v18H0Z",
  cabin: "M0 34h14.5v228H0Z",
  packs: "M4 129h10v19H4Z",
  cargoBays: "M0 62h11v56H0ZM0 180h11v54H0Z",
  centreTank: "M0 127h17v26H0Z",
  innerTank: "M19 126 41 136 62 146 93 162.5v6L52 153H19Z",
  outerTank: "M95 163.5 125 179.5v4L95 172Z",
  ventTank: "M127 180.5 136 185.3v3.2L127 185Z",
  slats: "M18 120.5 41 131.5V135l-23-10ZM62 141.5 101 162l43 23v3L62 145Z",
  heatedSlats: "M84 153 101 162l43 23-1 3-59-31.3Z",
  flaps:
    "M18 158.3 52 157q6-.3 12 2l49 18.6 1.6 7.4-53-17.5q-5-1.5-10.7-1.4l-32 1.1Z",
  spoilers:
    "M22 150l27 .3 2 5.2-29 .7ZM55 150.6l10 2.2 2.4 5.8-10.7-3.3ZM69 154.6l10.5 4 2.2 5.3-10.8-3.7ZM83.1 159.9l10.5 4.1 2.1 5.2-10.6-3.8ZM97.1 165.4l10 4 2 5-10-3.7Z",
  aileron: "M115.7 178.4l26 10.6 2.5 6.7-27-9.2Z",
  elevator: "M10.5 306.7 49.1 320.3l2.7 5L9 312.4Z",
  rudder: "M0 268h2.2v16L.6 330H0Z",
  antennas: "M0 72l2.6 6v9H0ZM0 212l2.6 6v9H0Z",
  finAntenna: "M0 249q2.6 16 2.4 35H0Z",
  noseGear: "M1 33h5v15H1Z",
  mainGear: "M17 162h6v18h-6ZM25 162h6v18h-6Z",
  lights:
    "M149 186a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM21 124a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM0 112a4 4 0 0 1 0 8ZM0 331a4 4 0 0 1 0 8Z",
  doors: "M10 28h8v12h-8ZM11 135h7v8h-7ZM11 145h7v8h-7ZM11 257h7v12h-7Z",
};

const areaClassName = cn(
  "fill-accent/30 opacity-0 transition-opacity",
  "duration-300 group-hover:opacity-100",
  "group-hover:delay-500",
  "group-has-focus-visible:opacity-100",
);

const chapterSystems: Record<
  string,
  {
    side: "left" | "right";
    y: number;
    trunk: string;
    branches?: string[];
    dots: [number, number][];
    parts?: (keyof typeof aircraftParts)[];
  }
> = {
  "01": {
    side: "left",
    y: 37,
    trunk: "M300 37H600V200",
    branches: ["M600 200V307H583", "M600 307H617"],
    dots: [
      [600, 200],
      [583, 307],
      [617, 307],
    ],
    parts: ["cabin", "packs"],
  },
  "02": {
    side: "left",
    y: 109,
    trunk: "M300 109H600V102",
    dots: [[600, 102]],
    parts: ["windows"],
  },
  "03": {
    side: "left",
    y: 181,
    trunk: "M300 181H600V204",
    branches: ["M600 204V442", "M600 442V516"],
    dots: [
      [600, 204],
      [600, 442],
      [600, 516],
    ],
    parts: ["antennas", "finAntenna"],
  },
  "04": {
    side: "left",
    y: 252,
    trunk: "M300 252H600V275H688",
    branches: ["M600 275H512", "M600 252V151", "M600 275V623"],
    dots: [
      [512, 275],
      [688, 275],
      [600, 151],
      [600, 623],
    ],
    parts: ["engine", "equipmentBay", "apu"],
  },
  "05": {
    side: "left",
    y: 324,
    trunk: "M300 324H600V102",
    dots: [[600, 102]],
    parts: ["windows"],
  },
  "06": {
    side: "left",
    y: 396,
    trunk: "M300 396H600V275H688",
    branches: ["M600 275H512", "M600 275V224", "M600 396V623"],
    dots: [
      [512, 275],
      [688, 275],
      [600, 224],
      [600, 421],
      [600, 623],
    ],
    parts: ["engine", "cargoBays", "apu"],
  },
  "07": {
    side: "left",
    y: 468,
    trunk: "M300 468H600V350H532",
    branches: ["M600 350H668", "M600 468V608H549", "M600 608H651"],
    dots: [
      [532, 350],
      [668, 350],
      [549, 608],
      [651, 608],
    ],
    parts: ["slats", "flaps", "spoilers", "aileron", "elevator", "rudder"],
  },
  "08": {
    side: "left",
    y: 539,
    trunk: "M300 539H600V309",
    branches: ["M600 326H506", "M600 326H694"],
    dots: [
      [600, 309],
      [506, 326],
      [694, 326],
    ],
    parts: ["centreTank", "innerTank", "outerTank", "ventTank"],
  },
  "09": {
    side: "left",
    y: 611,
    trunk: "M300 611H600V275H688",
    branches: [
      "M600 275H512",
      "M600 350H532M600 350H668",
      "M600 608H549M600 608H651",
    ],
    dots: [
      [512, 275],
      [688, 275],
      [532, 350],
      [668, 350],
      [549, 608],
      [651, 608],
    ],
    parts: [
      "engine",
      "noseGear",
      "mainGear",
      "slats",
      "flaps",
      "spoilers",
      "aileron",
      "elevator",
      "rudder",
    ],
  },
  "10": {
    side: "left",
    y: 683,
    trunk: "M300 683H600V102",
    branches: ["M600 255H512M600 255H688", "M600 360H413M600 360H787"],
    dots: [
      [600, 102],
      [512, 255],
      [688, 255],
      [413, 360],
      [787, 360],
    ],
    parts: ["windows", "inlet", "heatedSlats"],
  },
  "11": {
    side: "right",
    y: 37,
    trunk: "M900 37H600V102",
    dots: [[600, 102]],
    parts: ["windows"],
  },
  "12": {
    side: "right",
    y: 118,
    trunk: "M900 118H600V127",
    branches: ["M600 127V360H572", "M600 360H628"],
    dots: [],
    parts: ["noseGear", "mainGear"],
  },
  "13": {
    side: "right",
    y: 198,
    trunk: "M900 198H600V395H853",
    branches: ["M600 395H347", "M600 395V636"],
    dots: [
      [853, 395],
      [347, 395],
      [600, 636],
    ],
    parts: ["lights"],
  },
  "14": {
    side: "right",
    y: 279,
    trunk: "M900 279H600V83",
    branches: ["M600 279V151"],
    dots: [
      [600, 83],
      [600, 151],
    ],
    parts: ["radome", "equipmentBay"],
  },
  "15": {
    side: "right",
    y: 360,
    trunk: "M900 360H600V102",
    branches: ["M600 360V220"],
    dots: [
      [600, 102],
      [600, 220],
    ],
    parts: ["windows", "cabin"],
  },
  "16": {
    side: "right",
    y: 441,
    trunk: "M900 441H600V275H688",
    branches: ["M600 275H512", "M600 441V623"],
    dots: [
      [512, 275],
      [688, 275],
      [600, 623],
    ],
    parts: ["engine", "apu"],
  },
  "17": {
    side: "right",
    y: 522,
    trunk: "M900 522H600V623",
    dots: [[600, 623]],
    parts: ["apu"],
  },
  "18": {
    side: "right",
    y: 602,
    trunk: "M900 602H600V129H583",
    branches: ["M600 129H617", "M581 318H619", "M600 518H581M600 518H619"],
    dots: [],
    parts: ["doors"],
  },
  "19": {
    side: "right",
    y: 683,
    trunk: "M900 683H600V275H688",
    branches: ["M600 275H512"],
    dots: [
      [512, 275],
      [688, 275],
    ],
    parts: ["engine"],
  },
};

const getAirbus320ContentPageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const index = await QuestionBanks.get(QUESTION_BANK);
    return {
      title: index.title,
      description: index.description,
      chapters: getChapterSelection(index),
      breadcrumbs: [
        {
          label: index.shortTitle,
          link: { to: `/question-banks/${QUESTION_BANK}` as const },
        },
        { label: "Content" },
      ],
      omniSearch: {
        scope: QUESTION_BANK,
        index: [
          {
            section: index.shortTitle,
            items: [
              { text: "Home", href: `/question-banks/${QUESTION_BANK}` },
              {
                text: "Content",
                href: `/question-banks/${QUESTION_BANK}/content`,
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

const Airbus320ContentPage: FC = () => {
  const { chapters, breadcrumbs } = Route.useLoaderData();

  return (
    <Public background={PageBackground4}>
      <PublicHeader
        maxSize="6xl"
        showBreadcrumbs
        showLogo
        showThemeButton
        showOmniSearchButton
        breadcrumbs={breadcrumbs}
      />
      <Public.Main>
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
              Chapters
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
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={cn(
                  "absolute inset-0 hidden size-full overflow-visible",
                  "text-accent xl:block",
                )}
              >
                <GraphicAirplaneAirbus320Top
                  x="317.8"
                  y="62.5"
                  width="564.4"
                  height="595"
                  className={cn(
                    "text-[color-mix(in_srgb,var(--accent)_60%,var(--paper))]",
                    "[--silhouette-fill:var(--paper)]",
                  )}
                />
              </svg>
              <ul
                className={cn(
                  "m-0 flex list-none flex-col gap-2 p-0",
                  "xl:pointer-events-none xl:absolute xl:inset-0 xl:block",
                )}
              >
                {chapters.map((chapter) => {
                  const number = chapter.id.split(".")[1];
                  const icon = chapterIcons[number];
                  const { side, y, trunk, branches, dots, parts } =
                    chapterSystems[number];

                  return (
                    <li
                      key={chapter.id}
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
                        {[1.7, -1.7].map((scaleX) => (
                          <g
                            key={scaleX}
                            transform={`translate(600 71) scale(${scaleX} 1.7)`}
                            strokeWidth="0.85"
                          >
                            {parts?.map((part) => (
                              <path
                                key={part}
                                d={aircraftParts[part]}
                                className={areaClassName}
                              />
                            ))}
                          </g>
                        ))}
                        {[trunk, ...(branches ?? [])].map((line, index) => (
                          <path
                            key={line}
                            d={line}
                            pathLength="1"
                            className={cn(
                              "[stroke-dasharray:1] [stroke-dashoffset:1]",
                              "transition-[stroke-dashoffset] duration-300",
                              "group-hover:[stroke-dashoffset:0]",
                              "group-has-focus-visible:[stroke-dashoffset:0]",
                              "motion-reduce:transition-none",
                              index > 0 && "group-hover:delay-300",
                            )}
                          />
                        ))}
                        {dots.map(([cx, cy]) => (
                          <circle
                            key={`${cx}-${cy}`}
                            cx={cx}
                            cy={cy}
                            r="6"
                            className={cn(
                              "fill-accent opacity-0 transition-opacity",
                              "group-hover:opacity-100 group-hover:delay-500",
                              "group-has-focus-visible:opacity-100",
                            )}
                          />
                        ))}
                      </svg>
                      <ButtonChapterCardLink
                        to="/question-banks/$questionBank/content/$contentId"
                        params={{
                          questionBank: QUESTION_BANK,
                          contentId: chapter.id,
                        }}
                        icon={icon}
                        name={chapter.title}
                        chapterId={number}
                        numberOfQuestions={chapter.numberOfQuestions}
                        orientation={side}
                        size="compact"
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
      </Public.Main>
    </Public>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/(custom-a320)/question-banks/a320/content/",
)({
  component: Airbus320ContentPage,
  loader: () => getAirbus320ContentPageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `Chapters · ${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: `/question-banks/${QUESTION_BANK}/content`,
    }),
});
