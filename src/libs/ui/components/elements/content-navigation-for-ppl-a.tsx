import { createLink } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "../../utils/cn";
import { CardForContentNavigation } from "../base/card-for-content-navigation";
import { PplAirLawAndAtcProcedures } from "../outlines/subject-ppl-01-air-law-and-atc-procedures";
import { PplHumanPerformance } from "../outlines/subject-ppl-02-human-performance";
import { PplMeteorology } from "../outlines/subject-ppl-03-meteorology";
import { PplCommunications } from "../outlines/subject-ppl-04-communications";
import { PplPrinciplesOfFlight } from "../outlines/subject-ppl-05-principles-of-flight";
import { PplOperationalProcedures } from "../outlines/subject-ppl-06-operational-procedures";
import { PplFlightPerformanceAndPlanning } from "../outlines/subject-ppl-07-flight-performance-and-planning";
import { PplAircraftGeneralKnowledge } from "../outlines/subject-ppl-08-aircraft-general-knowledge";
import { PplNavigation } from "../outlines/subject-ppl-09-navigation";
import type { LinkProps } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

export type PplAContentNavigationSubjectId = keyof typeof subjectLayout;

const CardForContentNavigationLink = createLink(CardForContentNavigation);

const subjectLayout = {
  "01": { icon: PplAirLawAndAtcProcedures, side: "left", y: 80 },
  "02": { icon: PplHumanPerformance, side: "left", y: 220 },
  "03": { icon: PplMeteorology, side: "left", y: 360 },
  "04": { icon: PplCommunications, side: "left", y: 500 },
  "05": { icon: PplPrinciplesOfFlight, side: "left", y: 640 },
  "06": { icon: PplOperationalProcedures, side: "right", y: 100 },
  "07": { icon: PplFlightPerformanceAndPlanning, side: "right", y: 270 },
  "08": { icon: PplAircraftGeneralKnowledge, side: "right", y: 440 },
  "09": { icon: PplNavigation, side: "right", y: 610 },
} as const;

/** The icon the map uses for a PPL(A) subject, for pages that show one. */
export const getPplASubjectIcon = (
  id: string,
): FC<{ className?: string }> | undefined =>
  subjectLayout[id as PplAContentNavigationSubjectId]?.icon;

export const ContentNavigationForPplA: FC<{
  chapters: {
    id: PplAContentNavigationSubjectId;
    label: string;
    numberOfQuestions: number;
    to: LinkProps;
  }[];
  className?: string;
}> = ({ chapters, className }) => {
  const [hovered, setHovered] = useState<PplAContentNavigationSubjectId>();
  const [focused, setFocused] = useState<PplAContentNavigationSubjectId>();
  const active = hovered ?? focused;

  return (
    <div
      className={cn(
        "@container relative mx-auto w-full max-w-lg xl:aspect-5/3",
        "xl:max-w-[min(88rem,max(70rem,calc((100dvh-8rem)*5/3)))]",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="300 0 600 720"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "ppl-scene",
          "pointer-events-none absolute inset-y-0 left-1/4 hidden",
          "h-full w-1/2 overflow-visible text-accent xl:block",
          active && `active is-${active}`,
        )}
      >
        <style>{`
          .ppl-scene {
            --surface: var(--paper, white);
            --lit: color-mix(in srgb, currentColor 66%, var(--ink));
          }
          .ppl-scene .landscape, .ppl-scene .strip { color: color-mix(in srgb, currentColor 73%, var(--paper)) }
          .ppl-scene.active .plane { opacity: .48 }
          .ppl-scene.active .landscape > g, .ppl-scene.active .strip { opacity: .42 }
          .ppl-scene.is-08 .plane, .ppl-scene.is-01 .tower,
          .ppl-scene.is-04 .tower, .ppl-scene.is-03 .weather,
          .ppl-scene.is-06 .strip,
          .ppl-scene.is-06 .windsock, .ppl-scene.is-03 .windsock { color: var(--lit); opacity: 1 }
          .ppl-scene .topic { color: var(--lit); display: none; stroke-width: 2.2 }
          .ppl-scene.is-01 .subject-01,
          .ppl-scene.is-02 .subject-02,
          .ppl-scene.is-03 .subject-03,
          .ppl-scene.is-04 .subject-04,
          .ppl-scene.is-05 .subject-05,
          .ppl-scene.is-06 .subject-06,
          .ppl-scene.is-07 .subject-07,
          .ppl-scene.is-08 .subject-08,
          .ppl-scene.is-09 .subject-09 {
            display: inline;
            @media (prefers-reduced-motion: no-preference) {
              & .flight { animation: ppl-flight 5s .55s linear infinite both }
              & .leader { stroke-dasharray: 1 1; animation: ppl-trace .4s cubic-bezier(.36,0,.4,1) both }
              & .pin { animation: ppl-lock .3s .4s both }
              & .feature { animation: ppl-reveal .25s .42s both }
              & .route { animation: ppl-route .65s .42s linear infinite }
              & .air { animation: ppl-flow .55s .42s linear infinite }
              & .wave { animation: ppl-pulse 1.8s .42s ease-in-out infinite }
              & .wave:nth-child(2) { animation-delay: .64s }
              & .wave:nth-child(3) { animation-delay: .86s }
              & .needle { animation: ppl-compass 1.4s .5s both }
              & .pulse { stroke-dasharray: 1 1; animation: ppl-trace 1.7s .53s ease-in-out infinite }
              & .piston { animation: ppl-compress 1.25s .42s ease-in-out infinite alternate }
              & .gust { animation: ppl-gust 1.8s .42s ease-out infinite }
            }
          }
          .ppl-scene .leader { stroke-linecap: butt }
          .ppl-scene .pin { fill: var(--paper); transform-box: fill-box; transform-origin: center }
          .ppl-scene .glass { fill: var(--paper); stroke-width: 1.8 }
          .ppl-scene .guide { stroke-width: 1.5; stroke-dasharray: 4 5 }
          .ppl-scene .route { stroke-dasharray: 7 5 }
          .ppl-scene .air { stroke-dasharray: 8 6; stroke-width: 1.8 }
          .ppl-scene .wave { stroke-width: 1.8 }
          .ppl-scene .legend { fill: currentColor; stroke: none; text-anchor: middle; font: 600 13px ui-monospace, monospace }
          .ppl-scene .needle { transform: rotate(39deg) }
          .ppl-scene .fabric { transform: rotate(-6deg) }

          .ppl-scene .flight { offset-path: path("M390 218 494 177 602 212 688 174 796 216"); offset-distance: 38% }
          .ppl-scene.is-06 .terrain, .ppl-scene.is-07 .hangar, .ppl-scene.is-07 .terrain { opacity: .2 }

          @media (prefers-reduced-motion: no-preference) {
            .ppl-scene .plane, .ppl-scene .landscape > g, .ppl-scene .strip { transition: opacity .16s, color .16s }
            .ppl-scene.active .plane, .ppl-scene.active .landscape > g, .ppl-scene.active .strip { transition-delay: .4s }
            .ppl-scene.is-06 .light { animation: ppl-pulse 1s .4s ease-in-out infinite }
            .ppl-scene .beacon { animation: ppl-flash 3.2s ease-out infinite }
            .ppl-scene .fabric { animation: ppl-sock 5s ease-in-out infinite }
            .ppl-scene.is-03 .fabric { animation-duration: 1.6s }
          }
          @keyframes ppl-flight { 0% { opacity: 0; offset-distance: 0% } 7%,93% { opacity: 1 } 100% { opacity: 0; offset-distance: 100% } }
          @keyframes ppl-trace { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
          @keyframes ppl-lock { from { opacity: 0; transform: scale(2.4) } to { opacity: 1; transform: scale(1) } }
          @keyframes ppl-reveal { from { opacity: 0 } to { opacity: 1 } }
          @keyframes ppl-route { to { stroke-dashoffset: -12 } }
          @keyframes ppl-flow { to { stroke-dashoffset: -14 } }
          @keyframes ppl-pulse { 0%,100% { opacity: .22 } 50% { opacity: 1 } }
          @keyframes ppl-flash { 0%,11%,100% { opacity: .2 } 3%,7% { opacity: 1 } }
          @keyframes ppl-compass { 0% { transform: rotate(-45deg) } 60% { transform: rotate(48deg) } 85% { transform: rotate(36deg) } 100% { transform: rotate(39deg) } }
          @keyframes ppl-sock { 0%,100% { transform: rotate(-6deg) } 35% { transform: rotate(3deg) } 60% { transform: rotate(-10deg) } }
          @keyframes ppl-compress { to { transform: translateX(12px) } }
          @keyframes ppl-gust { 0% { opacity: 0; transform: translateX(18px) } 45% { opacity: 1 } 100% { opacity: 0; transform: translateX(-24px) } }
        `}</style>

        <g className="landscape">
          <g className="sun" transform="translate(777 89)">
            <circle r="39" />
            {[...Array(24).keys()].map((i) => {
              if (i >= 12 && i <= 16) return null;
              return (
                <path
                  key={i}
                  d={i % 2 ? "M0-48v-7" : "M0-48v-16"}
                  transform={`rotate(${i * 15})`}
                  strokeWidth="1.5"
                />
              );
            })}
            <path
              d="M-131 52q4-18 25-16 7-22 32-19 18-14 37 4 22-1 30 16 21 3 25 15Z"
              fill="var(--paper)"
            />
            <path
              d="M-108 36q10-2 17 2m54-17q-7 1-10 5m40 11q-5 0-10 2M-85 61h69m-47 8h33"
              strokeWidth="1.2"
            />
          </g>
          <g className="weather" fill="var(--paper)">
            <path
              d="M444 81q3-13 22-17 11-27 38-23 27-27 53 5 17 1 25 19 24-2 38 16Z"
              strokeWidth="1.35"
              opacity=".65"
            />
            <path d="M348 116q4-18 24-20-1-25 28-29 17-28 47-11 27-12 44 14 26-9 40 16 19-1 28 15 23 0 28 15Z" />
            <path
              d="M372 96q9-2 19 0m9-29q9-2 15 2m32-13q-7 4-10 10m54 4-7 5m47 11q-7 0-12 3m40 12q-8 0-11 2M360 125h107m13 0h71"
              strokeWidth="1.25"
              fill="none"
            />
            <path
              d="M406 134h27m-41 0h5m84 0h12"
              opacity=".6"
              strokeWidth="1.3"
            />
          </g>
          <g className="sky" strokeWidth="1.4">
            <path d="M571 135q11-5 21 4 7-10 19-10m-3 23q9-4 16 2 4-7 13-7m-28-39q7-3 12 2 3-7 11-7" />
            <path
              d="M338 181h72m-42 9h64m11 0h12m318 5h64m-30 9h57"
              opacity=".6"
            />
          </g>
          <g className="terrain" strokeWidth="1.4">
            <path
              d="M377 541q59-41 141-11l51 16M559 541q86-64 143-24 34 22 85 23m-68-15q46-35 92-8 28 17 65 15"
              opacity=".65"
            />
            <path d="M386 550q46-14 109 13l38 16m-61-24q85-34 180 9m-71 6q104-35 166-13m94 16 34-14" />
            <path
              d="M460 575q8 3 12 6m-65-43q55 14 94 37m-17-31q35 0 72 12m-25-20q28 1 52 11m-23 22q41-17 99-17m-73 26q57-18 96-17m-20-43q36-1 62 13m-340-5q26-17 63-17"
              strokeWidth="1.1"
              opacity=".8"
            />
            {[413, 438, 457, 643, 668, 695, 849, 866].map((x, i) => {
              return (
                <g
                  key={x}
                  transform={`translate(${x} 615) scale(${[1, 0.7, 0.85, 0.82, 1.05, 0.75, 1, 0.65][i]})`}
                >
                  <path
                    d="M0-53-10-33h5l-9 14h6l-9 12h34L8-19h6L5-33h5ZM0-7V0"
                    fill="var(--paper)"
                  />
                </g>
              );
            })}
            <path
              d="M327 615h546m-428 14h66m62 9h101m19 4h39m-6 7h66M487 650h57"
              opacity=".8"
            />
            <g transform="translate(532 609)" fill="var(--paper)">
              <path d="M-56 4v-23l17-14 17 14V4Zm34 0v-23h40V4m-40-23-17-14H1l17 14M-47 4v-18h16V4m-16-18 16 18m0-18-16 18" />
              <path d="M23 4v-35q9-17 18 0V4Zm0-33h18m5 33v-22q7-14 14 0V4Z" />
            </g>
            <path d="M325 656h550m-485-8h32m13-5h28m146 6h44m125-2h49" />
          </g>
          <g className="hangar" fill="var(--paper)">
            <path d="M693 637v-44l45-17 53 17v44Zm-6-44 51-21 59 21" />
            <path d="M701 637v-39h82v39Zm8 0v-39m65 0v39m-56-51h40m-41 5h43" />
            <path d="M735 637v-10m14 10v-10m-11 0-19-3 2-2 17 1m8 0 17-1 2 2-19 3m-6-8 2-12 2 12" />
            <circle cx="742" cy="623" r="6" />
            <path d="m738 627 8-8M694 637h107" />
          </g>
          <g className="windsock" transform="translate(828 553)">
            <path d="M0 95V-6m-5 101H5M0 0l-10-9v18Z" />
            <g transform="translate(-10 0)">
              <g className="fabric">
                <path d="M0-9-56 1v7L0 9Z" fill="var(--paper)" />
                <path
                  d="M-11-7V9m-11-14V8m-11-11V8m-12-9v9"
                  strokeWidth="2.8"
                />
              </g>
            </g>
            <circle cy="-7" r="2" fill="currentColor" />
          </g>
          <g className="tower" fill="var(--paper)">
            <path d="M332 656v-49h63v49Zm-4-49 10-9h49l12 9ZM341 598l-5-23h51l-5 23Z" />
            <path d="m332 575 9-9h40l10 9ZM352 566v-7m9 7v-20m12 20v-11m-28 20 3 23m13-23v23m17-23-4 23" />
            <path d="M338 656v-25h12v25m8-25h29v13h-29Zm15 0v13m-41-23h63m-56-7h48m-25 7v-7m-11 7v-7m22 7v-7m-48 42h78" />
            <circle
              className="beacon"
              cx="361"
              cy="545"
              r="2.6"
              fill="currentColor"
            />
          </g>
        </g>
        <g className="strip">
          <path d="M415 666h370l26 27H389Z" fill="var(--paper)" />
          <path d="M418 670h364m-382 19h400" strokeWidth="1.15" />
          <path d="M468 679.5h264" strokeDasharray="22 12" strokeWidth="1.8" />
          {[-1, 1].map((side) => {
            return (
              <g
                key={side}
                transform={`translate(600 0) scale(${side} 1)`}
                strokeWidth="1.5"
              >
                <path d="M158 674l9 11m-4-11 9 11m-4-11 9 11m-4-11 9 11m-4-11 9 11M108 674h13m-12 11h13" />
                {[16, 44, 72, 100, 128, 156, 184].map((x) => {
                  return (
                    <circle
                      key={x}
                      className="light"
                      cx={x}
                      cy="662"
                      r="1.65"
                      stroke="none"
                      fill="currentColor"
                    />
                  );
                })}
              </g>
            );
          })}
          <path
            d="M343 681h40m434 0h40M354 676v10m12-10v10m12-10v10m444-10v10m12-10v10m12-10v10"
            strokeWidth="1.35"
          />
        </g>
        <g
          className="plane"
          transform="translate(302 221) scale(.351)"
          strokeWidth="4.3"
        >
          <g fill="var(--surface)">
            <path d="M66 180q13-8 43-5 75 7 211 40l307 63 126 36-36 24-180-36-150-33L95 197q-25-6-31-13Z" />
            <path d="m407 271 18 6 80 104-15 2Z" />
            <path d="m1217 397 138-192q4-8 12-8l48 14q9 3 2 9l-10 5-57 167q-2 7-10 9Z" />
            <path
              d="m1356 220 20 4-56 162m39-189 2-7q4-3 5 1l1 7"
              strokeWidth="3"
            />
            <path d="M531 545q-4 19 9 44l9 23q19 15 79 0 16-4 21-14l1-20-26-26Z" />
            <path d="M543 610q1 23 21 29 26 8 42-26" />
            <path d="m796 553 13-4 45 78-14 8Z" />
            <path d="M848 678q3 32 25 37 29 7 47-28Z" />
            <path d="M835 653q4-15 22-24 19-9 49-6l52 8q9 2 8 18l-5 22q-5 9-28 15-46 14-83 6-14-4-16-23Z" />
            <path d="M521 537l13 3-13 67-10 8Z" />
            <ellipse
              cx="502"
              cy="646"
              rx="29"
              ry="38"
              transform="rotate(15 502 646)"
            />
            <path d="M518 603q14 6 10 23l-10 27-9 3-4-7 12-27q5-10-2-12Z" />
            <ellipse
              cx="508"
              cy="651"
              rx="9"
              ry="13"
              transform="rotate(15 508 651)"
            />
            <path d="M402 416q8-30 42-32l115-7 28-68q5-15 24-18 25-2 65 7l77 17 177 53 73 35 259 22 63 17q14 9 5 25-8 25-50 34-82 14-236 32l-226 20q-91 15-176 7-107-6-164-29-44-13-61-44-12-24-15-71Z" />
          </g>
          <g strokeWidth="3.3">
            <path d="m562 377 28-68q6-13 21-15l6 3-28 77Z" />
            <path d="m598 373 27-78 102 20q15 4 11 15l-25 81q-46-27-115-38Z" />
            <path d="m758 368q2-9 11-9l77 8q12 1 11 13l-2 44q0 11-8 11l-89-6q-8-1-7-10Z" />
            <path d="m891 375 56 10 21 18-56 19Z" />
          </g>
          <g strokeWidth="2.6">
            <path d="M411 408q16-26 56-23l106-8q61 0 135 36-112 6-210 3l-43-10" />
            <path d="M743 351q-12 32-19 69l-17 86m31-61 11-2m111-86 12 4 14 67" />
            <path d="M480 452q142 22 299 32l491 23M516 554l23 5 13 3m297 109q54 0 108-14" />
            <path d="M446 481q10 0 10 10-1 12-9 13-9 0-9-10t8-13Z" />
          </g>
          <g fill="var(--surface)">
            <path d="M1208 450q16-7 54-3l62 3 194 44q-36 5-89 1l-194-32q-22-4-27-8Z" />
            <path d="M695 524q2-6 15-10L972 389l27-4-18 16-264 132q-15 8-24 0Z" />
            <path d="M730 320q9-10 39-8l124 19 587 98q66 4 98 18l39 10q11 4 16 11-60-1-112-6L954 388l-202-40q-31-6-22-28Z" />
            <path d="M451 405q21 0 42 13l-1 26q-1 10-13 11l-27-4Z" />
            <g transform="translate(446 424) rotate(-22)" strokeWidth="3.5">
              {[0, 180].map((angle) => (
                <g key={angle} transform={`rotate(${angle})`}>
                  <path d="M-5-13Q-11-60-6-132Q-6-140 0-140T6-132L5-13Z" />
                  <path d="M-6-125H6" />
                </g>
              ))}
            </g>
            <path d="M393 422q18-15 44-27 12-5 18 2 9 10 8 29-1 21-10 29-5 4-13 0-28-14-47-33Z" />
            <path d="M442 394q11 6 12 23 3 21-7 38" strokeWidth="2.4" />
          </g>
          <g strokeWidth="2.6">
            <path d="M760 343q115 20 270 42l453 68m-18-20 76 12q22 4 39 15" />
            <path d="M109 187l271 59 122 22m-311-70 2 16m133 13 3 15M1021 378l16 16m132 5 10 13m136 8 8 13m112 8 5 14" />
            <path
              d="M564 429l4 79m307-63 7 90m-227-98 32 10M1311 411l95-176M853 680q12-34 76-42"
              opacity=".65"
            />
            <path
              d="M597 342l8 10m15-9 13 16m138 20 19 25m-3-28 11 14"
              strokeWidth="5"
              opacity=".62"
            />
            <path d="M936 490l84 3 157-22" />
            <path d="m860 320 69-76m-74 78 13 1" />
          </g>
        </g>
        <g className="topic subject-01">
          <path
            className="leader"
            pathLength="1"
            d="M300 80H306Q314 80 314 88V557Q314 567 324 567H349"
          />
          <g className="feature">
            <g transform="translate(361 545)">
              <path className="wave" d="M-9-9q9-9 18 0" />
              <path className="wave" d="M-16-16q16-16 32 0" />
              <path className="wave" d="M-23-23q23-23 46 0" />
            </g>
            <path d="M323 550V483H863V652M323 586v66" className="guide" />
            <path d="M323 503v-20h20m500 0h20v20" />
            <text className="legend" x="378" y="475">
              CTR
            </text>
          </g>
          <circle className="pin" cx="349" cy="567" r="4.5" />
        </g>
        <g className="topic subject-02">
          <path
            className="leader"
            pathLength="1"
            d="M300 220H423L464 179H479"
          />
          <g className="feature">
            <path d="M531 231 533 341" className="guide" />
            <circle className="glass" cx="533" cy="341" r="4" />
            <g transform="translate(531 179)">
              <circle className="glass" r="52" />
              <path
                d="M-16 17v-6q-8-7-8-22c0-15 9-24 23-24 12 0 21 9 21 22l6 10-6 2-1 6q0 8-14 6l-1 7M7-10h4m-31 31-10 5m38-5 12 5"
                strokeWidth="1.9"
              />
              <path d="M-22-12q-1-22 18-22 12 0 18 6" strokeWidth="3.3" />
              <rect
                className="glass"
                x="-26"
                y="-13"
                width="12"
                height="20"
                rx="5"
              />
              <path d="M-19 7q4 10 19 6" strokeWidth="1.8" />
              <circle cx="2" cy="13" r="2" fill="currentColor" />
              <path
                className="pulse"
                d="M-29 33h14l4-7 6 14 6-20 6 13h20"
                pathLength="1"
              />
            </g>
          </g>
          <circle className="pin" cx="479" cy="179" r="4.5" />
        </g>
        <g className="topic subject-03">
          <path
            className="leader"
            pathLength="1"
            d="M300 360H304Q314 360 314 350V150L348 116"
          />
          <g className="feature">
            <g className="gust" strokeWidth="1.8">
              <path d="M582 164h-85c-18 0-19-20-4-20q10 0 10 10M623 176H466q-18 0-18-11 0-10 10-10M570 188h-40q-16 0-16 10c0 11 15 13 17 2" />
            </g>
            <path className="air" d="M871 516h-89m61 12h-91m10 30h-42" />
            <path d="m787 511-7 5 7 5m-30 2-7 5 7 5" strokeWidth="1.65" />
          </g>
          <circle className="pin" cx="348" cy="116" r="4.5" />
        </g>
        <g className="topic subject-04">
          <path className="leader" pathLength="1" d="M300 500H316L361 545" />
          <g className="feature">
            <path d="m574 417 6 8 6-9" className="glass" />
            <path className="route" d="M361 545 580 425" strokeWidth="1.65" />
            {[
              [361, 545, 61],
              [580, 425, 241],
            ].map(([x, y, angle]) => {
              return (
                <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
                  <path className="wave" d="M-9-15q9-6 18 0" />
                  <path className="wave" d="M-16-26q16-11 32 0" />
                  <path className="wave" d="M-23-37q23-15 46 0" />
                </g>
              );
            })}
            <circle cx="580" cy="425" r="4" className="glass" />
          </g>
          <circle className="pin" cx="361" cy="545" r="4.5" />
        </g>
        <g className="topic subject-05">
          <path
            className="leader"
            pathLength="1"
            d="M300 640H304Q313 640 313 631V449H327"
          />
          <g className="feature">
            <path className="guide" d="M378 392 363 291" />
            <circle className="glass" cx="363" cy="291" r="4" />
            <g transform="translate(384 449) scale(.89)">
              <circle className="glass" r="64" />
              <path d="M-41 5c0-10 15-15 32-15 16 0 43 7 53 12-19-1-39 6-61 7-14 1-24 0-24-4Z" />
              <path
                className="air"
                d="M-47-33q17-7 33-7c19 0 31 5 59 9M-55-14c18-1 20-12 44-12 28 0 39 13 67 15M-56 17q19 0 29 4 12 4 30 1l53-6M-44 36q22 5 44 3l44-6"
              />
              <path d="m-4-1 4-4 4 4M0-5v-26" strokeWidth="1.65" />
            </g>
          </g>
          <circle className="pin" cx="327" cy="449" r="4.5" />
        </g>
        <g className="topic subject-06">
          <path
            className="leader"
            pathLength="1"
            d="M900 100H896Q886 100 886 110V522L828 547"
          />
          <g className="feature">
            <path
              d="M434 651H707Q740 651 740 618V545Q740 514 709 514H434Q401 514 401 547V619Q401 651 434 651"
              className="route"
            />
            <path
              d="M509 651l-10-6v12ZM640 514l10-6v12ZM740 574l-6 10h12ZM401 580l-6-10h12Z"
              fill="currentColor"
              stroke="none"
            />
            <g className="legend">
              <text x="610" y="505">
                DOWNWIND
              </text>
              <text x="570" y="640">
                UPWIND
              </text>
            </g>
          </g>
          <circle className="pin" cx="828" cy="547" r="4.5" />
        </g>
        <g className="topic subject-07">
          <path className="leader" pathLength="1" d="M900 270H850L796 216" />
          <g className="feature">
            <path
              className="route"
              d="M390 218 494 177 602 212 688 174 796 216"
            />
            <circle cx="390" cy="218" r="5" className="glass" />
            {[
              [494, 177],
              [602, 212],
              [688, 174],
            ].map(([x, y]) => {
              return (
                <path
                  key={x}
                  className="glass"
                  transform={`translate(${x} ${y})`}
                  d="M0-8 7 5H-7Z"
                />
              );
            })}
            <path d="M796 216v-28l18 6-18 7" className="glass" />
            <path
              className="flight"
              d="M-13-5h2l4 3h4l-3-12h3L3-2h6q10 2 0 4H3l-6 12h-3l3-12h-4l-4 3h-2l1-5Z"
              fill="currentColor"
              stroke="var(--paper)"
              strokeWidth="1.25"
            />
            <g className="legend">
              <text x="494" y="162">
                01
              </text>
              <text x="602" y="235">
                02
              </text>
              <text x="688" y="159">
                03
              </text>
            </g>
            <path d="M426 680h114q38 0 70-21l99-78" className="route" />
            <path d="m694 582 15-1-5 14M610 659v-44h56" strokeWidth="1.7" />
            <circle className="glass" cx="540" cy="680" r="4.5" />
            <circle className="glass" cx="666" cy="615" r="4.5" />
          </g>
          <circle className="pin" cx="796" cy="216" r="4.5" />
        </g>
        <g className="topic subject-08">
          <path className="leader" pathLength="1" d="M900 440H802L760 482" />
          <g className="feature">
            <path
              className="guide"
              d="M466 379 528 391 550 413V455L577 482H632"
            />
            <circle cx="466" cy="379" r="5" className="glass" />
            <g transform="translate(696 482)" strokeWidth="1.8">
              <circle r="64" className="glass" />
              <path d="M-19-19a27 27 0 0 1 38 0m-38 38a27 27 0 0 0 38 0" />
              {[-1, 1].map((side) => {
                return (
                  <g key={side} transform={`scale(${side} 1)`}>
                    <path d="M12-19h38v38H12" />
                    <path d="M21-23v4m7-4v4m7-4v4m7-4v4M21 19v4m7-4v4m7-4v4m7-4v4M50 0h6M43-19v-7l-6-7" />
                    <g className="piston">
                      <path
                        d="M12-15h14v30H12Zm9 0v30M12 0H-6"
                        fill="var(--paper)"
                      />
                    </g>
                  </g>
                );
              })}
              <circle r="8" className="glass" />
              <circle r="2" fill="currentColor" />
            </g>
          </g>
          <circle className="pin" cx="760" cy="482" r="4.5" />
        </g>
        <g className="topic subject-09">
          <path
            className="leader"
            pathLength="1"
            d="M900 610H896Q886 610 886 600V256L831 201H779"
          />
          <g className="feature">
            <g transform="translate(718 201)">
              <circle r="61" className="glass" />
              {[...Array(36).keys()].map((i) => {
                return (
                  <path
                    key={i}
                    d={i % 3 ? "M0-55v4" : "M0-55v8"}
                    transform={`rotate(${i * 10})`}
                    strokeWidth={i % 3 ? 1.3 : 2}
                  />
                );
              })}
              <path d="M-28 0h56M0-28v56" className="guide" />
              <g className="legend">
                <text y="-33">N</text>
                <text y="42">S</text>
                <text x="-38" y="5">
                  W
                </text>
                <text x="38" y="5">
                  E
                </text>
              </g>
              <g className="needle">
                <path d="M0-36 6 0 0 36-6 0Z" className="glass" />
                <path d="M0-36 6 0H-6Z" fill="currentColor" />
                <circle r="3" className="glass" />
                <path d="M-5-60v-6H5v6" />
              </g>
            </g>
            <path d="M675 245 628 307" className="guide" />
            <circle cx="628" cy="307" r="4" className="glass" />
          </g>
          <circle className="pin" cx="779" cy="201" r="4.5" />
        </g>
      </svg>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 xl:block">
        {chapters.map(({ id, label, numberOfQuestions, to }) => {
          const { icon, side, y } = subjectLayout[id];
          const unit = numberOfQuestions === 1 ? "question" : "questions";

          return (
            <li key={id}>
              <CardForContentNavigationLink
                {...to}
                id={id}
                title={label}
                label={`${numberOfQuestions} ${unit}`}
                icon={icon}
                orientation={side}
                onMouseEnter={() => setHovered(id)}
                onMouseLeave={() => setHovered(undefined)}
                onFocus={(event) => {
                  if (!event.currentTarget.matches(":focus-visible")) return;
                  setHovered(undefined);
                  setFocused(id);
                }}
                onBlur={() => setFocused(undefined)}
                style={{ "--y": `${y / 7.2}%` } as CSSProperties}
                className={cn(
                  "xl:absolute xl:top-(--y) xl:w-1/4 xl:-translate-y-1/2",
                  side === "left" ? "xl:left-0" : "xl:right-0",
                  active === id && "xl:border-accent xl:bg-accent-soft",
                )}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
};
