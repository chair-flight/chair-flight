import { createFileRoute, createLink } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { getChapterSelection } from "../../../libs/core/question-bank/get-chapter-selection";
import { QuestionBanks } from "../../../libs/providers/question-bank-db";
import { ButtonChapterCard } from "../../../libs/ui/components/base/button-chapter-card";
import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { Public } from "../../../libs/ui/components/containers/public";
import { B737AirplaneGeneral } from "../../../libs/ui/components/outlines/b737-01-airplane-general";
import { B737AirSystems } from "../../../libs/ui/components/outlines/b737-02-air-systems";
import { B737AntiIceAndRain } from "../../../libs/ui/components/outlines/b737-03-anti-ice-and-rain";
import { B737AutomaticFlight } from "../../../libs/ui/components/outlines/b737-04-automatic-flight";
import { B737Communications } from "../../../libs/ui/components/outlines/b737-05-communications";
import { B737Electrical } from "../../../libs/ui/components/outlines/b737-06-electrical";
import { B737EnginesApu } from "../../../libs/ui/components/outlines/b737-07-engines-apu";
import { B737FireProtection } from "../../../libs/ui/components/outlines/b737-08-fire-protection";
import { B737FlightControls } from "../../../libs/ui/components/outlines/b737-09-flight-controls";
import { B737FlightInstrumentsAndDisplays } from "../../../libs/ui/components/outlines/b737-10-flight-instruments-and-displays";
import { B737FlightManagementAndNav } from "../../../libs/ui/components/outlines/b737-11-flight-management-and-nav";
import { B737Fuel } from "../../../libs/ui/components/outlines/b737-12-fuel";
import { B737Hydraulics } from "../../../libs/ui/components/outlines/b737-13-hydraulics";
import { B737LandingGear } from "../../../libs/ui/components/outlines/b737-14-landing-gear";
import { B737WarningSystems } from "../../../libs/ui/components/outlines/b737-15-warning-systems";
import { GraphicAirplaneBoeing737Top } from "../../../libs/ui/components/outlines/graphic-airplane-boeing-737-top";
import { PageBackground5 } from "../../../libs/ui/components/outlines/page-background-5";
import { buildPageHead } from "../../../libs/ui/utils/build-page-head";
import { cn } from "../../../libs/ui/utils/cn";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

const QUESTION_BANK = "b737";

const ButtonChapterCardLink = createLink(ButtonChapterCard);

const chapterIcons: Record<string, FC<{ className?: string }>> = {
  "01": B737AirplaneGeneral,
  "02": B737AirSystems,
  "03": B737AntiIceAndRain,
  "04": B737AutomaticFlight,
  "05": B737Communications,
  "06": B737Electrical,
  "07": B737EnginesApu,
  "08": B737FireProtection,
  "09": B737FlightControls,
  "10": B737FlightInstrumentsAndDisplays,
  "11": B737FlightManagementAndNav,
  "12": B737Fuel,
  "13": B737Hydraulics,
  "14": B737LandingGear,
  "15": B737WarningSystems,
};

const aircraftParts = {
  engine:
    "M40 141q0-2.8 3.2-3.5 7.8-1.6 15.6.1 3 .7 3.1 3.5l.5 15.4c-.2 8-2.1 15-5.8 20.1l-4.3 5.2h-4.4l-4.2-6.2c-2.8-5.5-4.2-12.6-4.1-20.2Z",
  inlet:
    "M40 141q0-2.8 3.2-3.5 7.8-1.6 15.6.1 3 .7 3.1 3.5l.2 6.7q-11-2.4-22-.4Z",
  apu: "M0 364h4q4 1 4 6v18l-3 5v6H0Z",
  windows:
    "M.6 16.3 6 18.8l2.2 5.6-7.6-3.1ZM7.2 19.6l3.9 3.7 1.8 5-3.5-2.7ZM12.2 24.9l1.9 3.4 1.1 4.3-2.1-2.9Z",
  radome: "M0 .6c3.8 0 7.3 5.8 10.3 13.4H0Z",
  equipmentBay: "M0 52h9v18H0Z",
  airframe:
    "M0 .6c-3.8 0-7.3 5.8-10.3 13.4-5.9 14.8-8.9 37.6-9 58.6l-.1 64.8c0 10.7-2.7 17.8-3 27.1l-.5 42.8q0 12.1 3.7 28.1l.1 58.8c.1 21.7 2.9 44.3 7 63.6 3.1 16.8 7.8 31.7 11 39.9l.8 1Z",
  wing: "M22 153.3 169 234.8q4 2.2 6.7 5.1l7.8 20.7 1.1 6.6-8.5-9.5q-1.6-1.8-4.5-2.7L62 219.4q-3.4-1.1-6.7-1.1H22Z",
  tailplane: "M9 351.5 72.3 397q1.6 1.2 1.8 3.3l.2 5.1-66-17.5Z",
  krueger: "M17 150.5 40 163.3v7.1l-21.5-12.1Z",
  slats: "M62 175.5 169 234.8l-.2 5.9-107.1-58.2Z",
  heatedSlats: "M62 175.5l80 44.3-.2 6.2-80.1-43.5Z",
  flaps: "M20 200 58 206.8V216.9H20ZM59 207.4l63.2 24.3 1.1 6.9-64.3-21.3Z",
  spoilers:
    "m22 191.5 33.9 7.4 1.5 6.1-35.6-6.7ZM60.4 200.1l13.7 5.3 2 6.8-14.9-5.7ZM76.4 206.5l13.2 5.5 1.7 6.4-13.2-5.2ZM91.8 212.7l12.5 5.5 1.7 5.9-12.7-5ZM106.5 219.1l11.9 5.2 1.6 5.4-12.2-4.8Z",
  aileron: "M123.2 233.3l35 13.3 1.7 4.3-35.8-11.9Z",
  elevator: "M11 379l61.2 22.7 2.1 3.7-63.3-16.8Z",
  rudder: "M0 350h2.6l-1 28L0 404Z",
  packs: "M4 180h11v17H4Z",
  cargoBays: "M0 80h10.3v50H0ZM0 215h10.3v55H0Z",
  antennas: "M0 96l2.6 6v9H0ZM0 258l2.6 6v9H0Z",
  finAntenna: "M0 294q3 11 3.1 34l-.1 8H0Z",
  noseGear: "M1.2 49h3.4v12H1.2Z",
  mainGear: "M14 198h5v15h-5ZM21 198h5v15h-5Z",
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
    areas?: string[];
    parts?: (keyof typeof aircraftParts)[];
  }
> = {
  "01": {
    side: "left",
    y: 45,
    trunk: "M300 45H600V150",
    dots: [[600, 150]],
    parts: ["airframe", "wing", "tailplane", "engine"],
  },
  "02": {
    side: "left",
    y: 135,
    trunk: "M300 135H600V337",
    branches: ["M600 337H526V293", "M600 337H674V293", "M600 337V619"],
    dots: [
      [526, 293],
      [674, 293],
      [600, 337],
      [600, 619],
    ],
    parts: ["engine", "packs", "apu"],
  },
  "03": {
    side: "left",
    y: 225,
    trunk: "M300 225H600V98",
    branches: ["M600 225V354H454", "M600 354H746"],
    dots: [
      [600, 98],
      [454, 354],
      [746, 354],
    ],
    parts: ["windows", "inlet", "heatedSlats"],
  },
  "04": {
    side: "left",
    y: 315,
    trunk: "M300 315H600V98",
    dots: [[600, 98]],
    parts: ["windows"],
  },
  "05": {
    side: "left",
    y: 405,
    trunk: "M300 405H600V215",
    branches: ["M600 405V451", "M600 405V519"],
    dots: [
      [600, 215],
      [600, 451],
      [600, 519],
    ],
    parts: ["antennas", "finAntenna"],
  },
  "06": {
    side: "left",
    y: 495,
    trunk: "M300 495H600V293H526",
    branches: ["M600 293H674", "M600 495V619", "M600 293V150"],
    dots: [
      [526, 293],
      [674, 293],
      [600, 619],
      [600, 150],
    ],
    parts: ["engine", "equipmentBay", "apu"],
  },
  "07": {
    side: "left",
    y: 585,
    trunk: "M300 585H600V293H526",
    branches: ["M600 293H674", "M600 585V619"],
    dots: [
      [526, 293],
      [674, 293],
      [600, 619],
    ],
    parts: ["engine", "apu"],
  },
  "08": {
    side: "left",
    y: 675,
    trunk: "M300 675H600V293H526",
    branches: ["M600 293H674", "M600 293V215", "M600 675V619"],
    dots: [
      [526, 293],
      [674, 293],
      [600, 215],
      [600, 416],
      [600, 619],
    ],
    parts: ["engine", "cargoBays", "apu"],
  },
  "09": {
    side: "right",
    y: 60,
    trunk: "M900 60H600V376H469",
    branches: ["M600 376H731", "M600 376V609"],
    dots: [
      [469, 376],
      [731, 376],
      [600, 609],
    ],
    parts: [
      "krueger",
      "slats",
      "flaps",
      "spoilers",
      "aileron",
      "elevator",
      "rudder",
    ],
  },
  "10": {
    side: "right",
    y: 160,
    trunk: "M900 160H600V98",
    dots: [[600, 98]],
    parts: ["windows"],
  },
  "11": {
    side: "right",
    y: 260,
    trunk: "M900 260H600V71",
    branches: ["M600 260V150"],
    dots: [
      [600, 71],
      [600, 150],
    ],
    parts: ["radome", "equipmentBay"],
  },
  "12": {
    side: "right",
    y: 360,
    trunk: "M900 360H600V330",
    branches: ["M600 360H510V350", "M690 360V350"],
    dots: [
      [600, 330],
      [510, 350],
      [690, 350],
    ],
    areas: [
      "M565 305 600 290l35 15v52h-70Z",
      "M635 305l55 26 99 55v19l-99-36-55-12Z",
      "M565 305l-55 26-99 55v19l99-36 55-12Z",
      "M804 392l29 17v14l-29-11Z",
      "M396 392l-29 17v14l29-11Z",
    ],
  },
  "13": {
    side: "right",
    y: 460,
    trunk: "M900 460H600V366H469",
    branches: [
      "M600 366H731",
      "M600 460V619",
      "M600 366V143",
      "M600 293H526",
      "M600 293H674",
    ],
    dots: [
      [469, 366],
      [731, 366],
      [526, 293],
      [674, 293],
      [600, 143],
      [600, 619],
    ],
    parts: [
      "engine",
      "noseGear",
      "mainGear",
      "krueger",
      "slats",
      "flaps",
      "spoilers",
      "aileron",
      "elevator",
      "rudder",
    ],
  },
  "14": {
    side: "right",
    y: 560,
    trunk: "M900 560H600V143",
    branches: ["M600 363H571", "M600 363H629"],
    dots: [
      [600, 143],
      [571, 363],
      [629, 363],
    ],
    parts: ["noseGear", "mainGear"],
  },
  "15": {
    side: "right",
    y: 660,
    trunk: "M900 660H600V98",
    dots: [[600, 98]],
    parts: ["windows"],
  },
};

const getBoeing737ContentPageData = createServerFn({ method: "GET" })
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

const Boeing737ContentPage: FC = () => {
  const { chapters, breadcrumbs } = Route.useLoaderData();

  return (
    <Public background={PageBackground5}>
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
                <GraphicAirplaneBoeing737Top
                  x="324.6"
                  y="55.8"
                  width="550.8"
                  height="608.4"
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
                  const { side, y, trunk, branches, dots, areas, parts } =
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
                        {areas?.map((area) => (
                          <path
                            key={area}
                            d={area}
                            strokeWidth="1.5"
                            className={areaClassName}
                          />
                        ))}
                        {[1.457, -1.457].map((scaleX) => (
                          <g
                            key={scaleX}
                            transform={`translate(600 62.7) scale(${scaleX} 1.457)`}
                            strokeWidth="1"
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
  "/(public-question-banks)/(custom-b737)/question-banks/b737/content/",
)({
  component: Boeing737ContentPage,
  loader: () => getBoeing737ContentPageData(),
  head: ({ loaderData }) =>
    buildPageHead({
      title: `Chapters · ${loaderData?.title} · Chair Flight`,
      description: loaderData?.description,
      path: `/question-banks/${QUESTION_BANK}/content`,
    }),
});
