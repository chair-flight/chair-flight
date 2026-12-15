import { createLink } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "../../utils/cn";
import { CardForContentNavigation } from "../base/card-for-content-navigation";
import { AtplAirLaw } from "../outlines/subject-atpl-010-air-law";
import { AtplAircraftGeneralKnowledge } from "../outlines/subject-atpl-021-aircraft-general-knowledge";
import { AtplInstruments } from "../outlines/subject-atpl-022-instruments";
import { AtplMassAndBalance } from "../outlines/subject-atpl-031-mass-and-balance";
import { AtplPerformance } from "../outlines/subject-atpl-032-performance";
import { AtplFlightPlanningAndMonitoring } from "../outlines/subject-atpl-033-flight-planning-and-monitoring";
import { AtplHumanPerformanceAndLimitations } from "../outlines/subject-atpl-040-human-performance-and-limitations";
import { AtplMeteorology } from "../outlines/subject-atpl-050-meteorology";
import { AtplGeneralNavigation } from "../outlines/subject-atpl-061-general-navigation";
import { AtplRadioNavigation } from "../outlines/subject-atpl-062-radio-navigation";
import { AtplOperationalProcedures } from "../outlines/subject-atpl-070-operational-procedures";
import { AtplPrinciplesOfFlight } from "../outlines/subject-atpl-081-principles-of-flight";
import { AtplCommunications } from "../outlines/subject-atpl-090-communications";
import type { LinkProps } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

export type AtplAContentNavigationSubjectId = keyof typeof subjectLayout;

const CardForContentNavigationLink = createLink(CardForContentNavigation);

const subjectLayout = {
  "010": { icon: AtplAirLaw, side: "left", y: 60 },
  "021": { icon: AtplAircraftGeneralKnowledge, side: "left", y: 160 },
  "022": { icon: AtplInstruments, side: "left", y: 260 },
  "031": { icon: AtplMassAndBalance, side: "left", y: 360 },
  "032": { icon: AtplPerformance, side: "left", y: 460 },
  "033": { icon: AtplFlightPlanningAndMonitoring, side: "left", y: 560 },
  "040": { icon: AtplHumanPerformanceAndLimitations, side: "left", y: 660 },
  "050": { icon: AtplMeteorology, side: "right", y: 70 },
  "061": { icon: AtplGeneralNavigation, side: "right", y: 185 },
  "062": { icon: AtplRadioNavigation, side: "right", y: 300 },
  "070": { icon: AtplOperationalProcedures, side: "right", y: 415 },
  "081": { icon: AtplPrinciplesOfFlight, side: "right", y: 530 },
  "090": { icon: AtplCommunications, side: "right", y: 645 },
} as const;

/** The icon the map uses for an ATPL(A) subject, for pages that show one. */
export const getAtplASubjectIcon = (
  id: string,
): FC<{ className?: string }> | undefined =>
  subjectLayout[id as AtplAContentNavigationSubjectId]?.icon;

export const ContentNavigationForAtplA: FC<{
  chapters: {
    id: AtplAContentNavigationSubjectId;
    label: string;
    numberOfQuestions: number;
    to: LinkProps;
  }[];
  className?: string;
}> = ({ chapters, className }) => {
  const [hovered, setHovered] = useState<AtplAContentNavigationSubjectId>();
  const [focused, setFocused] = useState<AtplAContentNavigationSubjectId>();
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
          "atpl-scene",
          "pointer-events-none absolute inset-y-0 left-1/4 hidden",
          "h-full w-1/2 overflow-visible text-accent xl:block",
          active && `active is-${active}`,
        )}
      >
        <style>{`
          .atpl-scene {
            --surface: var(--paper, white);
            --lit: color-mix(in srgb, currentColor 66%, var(--ink));
          }
          .atpl-scene .landscape, .atpl-scene .strip { color: color-mix(in srgb, currentColor 73%, var(--paper)) }
          .atpl-scene.active .plane { opacity: .48 }
          .atpl-scene.active :where(.landscape) > g, .atpl-scene.active .strip { opacity: .42 }
          .atpl-scene.is-021 .plane, .atpl-scene.is-010 .tower,
          .atpl-scene.is-090 .tower, .atpl-scene.is-050 .weather,
          .atpl-scene.is-070 .strip,
          .atpl-scene.is-062 .satellite, .atpl-scene.is-062 .radio { color: var(--lit); opacity: 1 }
          .atpl-scene .topic { color: var(--lit); display: none; stroke-width: 2.2 }
          .atpl-scene.is-010 .subject-010,
          .atpl-scene.is-021 .subject-021,
          .atpl-scene.is-022 .subject-022,
          .atpl-scene.is-031 .subject-031,
          .atpl-scene.is-032 .subject-032,
          .atpl-scene.is-033 .subject-033,
          .atpl-scene.is-040 .subject-040,
          .atpl-scene.is-050 .subject-050,
          .atpl-scene.is-061 .subject-061,
          .atpl-scene.is-062 .subject-062,
          .atpl-scene.is-070 .subject-070,
          .atpl-scene.is-081 .subject-081,
          .atpl-scene.is-090 .subject-090 {
            display: inline;
            @media (prefers-reduced-motion: no-preference) {
              & .flight { animation: atpl-flight 5s .55s linear infinite both }
              & .leader { stroke-dasharray: 1 1; animation: atpl-trace .4s cubic-bezier(.36,0,.4,1) both }
              & .pin { animation: atpl-lock .3s .4s both }
              & .feature { animation: atpl-reveal .25s .42s both }
              & .route { animation: atpl-route .65s .42s linear infinite }
              & .air { animation: atpl-flow .55s .42s linear infinite }
              & .wave { animation: atpl-pulse 1.8s .42s ease-in-out infinite }
              & .wave:nth-child(2) { animation-delay: .64s }
              & .wave:nth-child(3) { animation-delay: .86s }
              & .needle { animation: atpl-compass 1.4s .5s both }
              & .pulse { stroke-dasharray: 1 1; animation: atpl-trace 1.7s .53s ease-in-out infinite }
              & .bank { animation: atpl-bank 1.6s .5s both }
              & .weight { animation: atpl-weight 1.65s .5s ease-in-out infinite }
              & .jet { animation: atpl-jet .22s .42s linear infinite }
            }
          }
          .atpl-scene .leader { stroke-linecap: butt }
          .atpl-scene .pin { fill: var(--paper); transform-box: fill-box; transform-origin: center }
          .atpl-scene .glass { fill: var(--paper); stroke-width: 1.8 }
          .atpl-scene .guide { stroke-width: 1.5; stroke-dasharray: 4 5 }
          .atpl-scene .route { stroke-dasharray: 7 5 }
          .atpl-scene .air { stroke-dasharray: 8 6; stroke-width: 1.8 }
          .atpl-scene .wave { stroke-width: 1.8 }
          .atpl-scene .legend { fill: currentColor; stroke: none; text-anchor: middle; font: 600 13px ui-monospace, monospace }
          .atpl-scene .needle { transform: rotate(39deg) }
          .atpl-scene .bank { transform: rotate(-17deg) }
          .atpl-scene.is-032 .strip { opacity: .25 }

          .atpl-scene .flight { offset-path: path("M390 218 494 177 602 212 688 174 796 216"); offset-distance: 38% }
          .atpl-scene.is-032 .terminal, .atpl-scene.is-032 .terrain { opacity: .2 }

          @media (prefers-reduced-motion: no-preference) {
            .atpl-scene .plane, .atpl-scene .landscape > g, .atpl-scene .strip { transition: opacity .16s, color .16s }
            .atpl-scene.active .plane, .atpl-scene.active .landscape > g, .atpl-scene.active .strip { transition-delay: .4s }
            .atpl-scene.is-070 .light { animation: atpl-pulse 1s .4s ease-in-out infinite }
            .atpl-scene .beacon { animation: atpl-flash 3.2s ease-out infinite }
            .atpl-scene.is-050 .rain { animation: atpl-rain .65s .42s linear infinite }
            .atpl-scene.is-050 .lightning { opacity: .42 }
            .atpl-scene.is-050 .landscape > g:not(.weather),
            .atpl-scene.is-050 .plane, .atpl-scene.is-050 .strip,
            .atpl-scene.is-050 .lightning { animation: atpl-strike 4.8s .68s ease-out infinite }
          }
          @keyframes atpl-flight { 0% { opacity: 0; offset-distance: 0% } 7%,93% { opacity: 1 } 100% { opacity: 0; offset-distance: 100% } }
          @keyframes atpl-trace { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
          @keyframes atpl-lock { from { opacity: 0; transform: scale(2.4) } to { opacity: 1; transform: scale(1) } }
          @keyframes atpl-reveal { from { opacity: 0 } to { opacity: 1 } }
          @keyframes atpl-route { to { stroke-dashoffset: -12 } }
          @keyframes atpl-flow { to { stroke-dashoffset: -14 } }
          @keyframes atpl-pulse { 0%,100% { opacity: .22 } 50% { opacity: 1 } }
          @keyframes atpl-flash { 0%,11%,100% { opacity: .2 } 3%,7% { opacity: 1 } }
          @keyframes atpl-strike {
            0%, 3%, 4%, 16%, 44%, 47%, 48%, 51%, 53%, 66%, 100% { opacity: .42; color: inherit }
            1%, 49% { opacity: .86; color: var(--lit) }
            45% { opacity: .75; color: var(--lit) }
            5%, 7%, 54%, 57% { opacity: 1; color: var(--lit) }
          }
          @keyframes atpl-compass { 0% { transform: rotate(-45deg) } 60% { transform: rotate(48deg) } 85% { transform: rotate(36deg) } 100% { transform: rotate(39deg) } }
          @keyframes atpl-bank { 0% { transform: rotate(0) } 60% { transform: rotate(-24deg) } 100% { transform: rotate(-17deg) } }
          @keyframes atpl-weight { 50% { transform: translateY(6px) } }
          @keyframes atpl-jet { to { stroke-dashoffset: -15 } }
          @keyframes atpl-rain { to { stroke-dashoffset: -22 } }
        `}</style>

        <g className="landscape">
          <g className="sky" strokeWidth="1.25">
            <path
              d="M647 128Q725 73 872 75"
              strokeDasharray="9 7"
              opacity=".65"
            />
            <path d="M669 47h8m-4-4v8m59 73h10m-5-5v10m-5-106h5m-2.5-2.5v5M858 154h7m-3.5-3.5v7" />
            <path
              d="M693 187h37m10 0h19m-39 8h94M335 183h51m10 0h23m-52 8h31"
              opacity=".65"
            />
          </g>
          <g
            className="satellite"
            transform="translate(811 77) rotate(26)"
            fill="var(--paper)"
          >
            <path d="M-50-9h32V9h-32ZM18-9h32V9H18Z" />
            <path
              d="M-50 0h32m36 0h32M-42-9V9m8-18V9m8-18V9M26-9V9m8-18V9m8-18V9"
              strokeWidth="1.1"
            />
            <path d="M-18 0h36m-23-14v-5H5v5" />
            <rect x="-11" y="-14" width="22" height="28" rx="2" />
            <circle r="6" />
            <path d="M-8 14v4l-3 3q11 6 22 0l-3-3v-4M0 24v4" />
          </g>
          <g className="weather">
            <path
              d="M455 92q-1-21 25-27 4-20 27-21 12-27 37-21 28-23 54 7 28-4 38 22 24 0 34 19 25-1 35 14H558"
              strokeWidth="1.5"
            />
            <path
              d="M350 115q-1-17 26-21 1-27 29-29 12-34 46-23 28-20 53 5 19 2 24 20 24-7 41 13 29-3 37 19 23-1 32 14l-32 4H393Z"
              fill="var(--paper)"
            />
            <path
              d="M377 94q12-3 19 1m11-28q11-2 17 2m25-25q-8 8-9 17m65-14q-10-1-18 4m41 17q-2 5 1 11m41 2q6 7 6 15M391 107h57m32 0h17m9 0h94"
              strokeWidth="1.25"
              opacity=".75"
            />
          </g>
          <g className="terrain" strokeWidth="1.35">
            <path
              d="M328 575h67l48-33 16 6 39-27 37 17 22-14m48 2 11-7 37 26m87 24 8 3h123"
              opacity=".48"
            />
            <path d="m383 588 57-31 16 4 57-39 19 10 53-39 53 42 17-6 44 31 16-5 68 31h87" />
            <path
              d="M496 560l36-28m13-9 20-5 7 5 11-13 9 10 9-5 16 3m-46 12-37 33m56-37 12 7 10 15m26-13 33 23M478 546l18-6 6 3 12-10 14 9"
              opacity=".72"
            />
            <path
              d="M391 588h74m12 0h55m30-13h56m-8 11h30M776 595h46m21 0h20"
              opacity=".65"
            />
            <path
              d="M637 607v-19h12v-19h12v38Zm28 0v-25h10v-15h19v40Zm32 0v-25h15v25Zm18 0v-38l9-10 8 10v38Zm20 0v-21h13v-9h10v30Zm27 0v-17h11v17Z"
              fill="var(--paper)"
            />
            <path
              d="M620 607h179m-118-33v27m6-27v27m34-28v20m5-20v20"
              opacity=".7"
            />
          </g>
          <g className="terminal" strokeWidth="1.4">
            <path
              d="M325 656h550M407 646v-29h64l12-12h71l11 12h72v29Z"
              fill="var(--paper)"
            />
            <path d="M400 617h72l10-12h73l11 12h77m-238 6h234m-226 13h217M471 617l3 29m90-29-3 29m-82-32h77m-69 0v-9m14 9v-9m35 9v-9m14 9v-9" />
            {[...Array(19).keys()].map((i) => {
              return (
                <path key={i} d={`M${414 + i * 12} 623v13`} strokeWidth="1.1" />
              );
            })}
            {[425, 515, 605].map((x) => {
              return (
                <path
                  key={x}
                  transform={`translate(${x} 0)`}
                  d="M-3 656v-13h-6v-8l15-3h10v9l-13 2v13m8-23v8"
                  fill="var(--paper)"
                />
              );
            })}
            <path d="M655 646v-21l32-9 43 9v21Zm9 0v-16h57v16m-57-10h57m-28 0v10m49 0h43m-97 5h60m-345 0h45M762 646v-27m-5 0h10" />
          </g>
          <g className="radio" fill="var(--paper)">
            <path d="M798 656v-16l8-5h45l8 5v16m-62-16h63m-50 16v-10h8v10m20 0v-10h10v10" />
            <path d="M803 635v-7h51v7m-55-7h59M821 628l5-25h5l5 25m-7-25v-6" />
            {[807, 814, 843, 850].map((x) => {
              return <path key={x} d={`M${x} 628v-7`} strokeWidth="1.35" />;
            })}
            <circle cx="829" cy="596" r="2" fill="currentColor" />
          </g>
          <g className="tower" fill="var(--paper)">
            <path d="M346 656l5-75h17l5 75ZM350 594h19m-20 8h20m-11 0-2 54m7-54 2 54" />
            <path d="M331 550h57l-8 26-11 8h-19l-11-8Z" />
            <path d="M335 550l7-9h35l7 9m-57 0h65m-59 8h53m-47 18h41m-36-26 5 26m10-26v26m16-26-5 26m-36 6h51m-50-8v8m49-8v8" />
            <path d="M347 541v-7m12 7v-20m13 20v-11m-16-2h6m-19 128h34" />
            <circle
              className="beacon"
              cx="359"
              cy="519"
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
          transform="translate(257 195) scale(.69)"
          strokeWidth="2.35"
        >
          <g fill="var(--surface)">
            <path d="M204 238q-11 8-11 24-1 14 9 21l56 32q12 6 22 2l9-5 8 1 4-6 7 3 2-8-28-39Z" />
            <path d="M557 303q39 9 76 12 16 1 29-8l128-87q4-3 8 0l22 13-98 163-47-21Z" />
            <path d="m409 225 12-10 2 2-7 12Zm149 81 7-8 3 1-4 9Z" />
            <path d="M115 140q4-9 22-10l20 1q8-10 26-9 38 1 80 22 49 23 108 57l178 98q54 31 98 54l65 36q11 6 14 14 4 11-2 20l-7 9q-2 2-9 2-71-2-138-18-66-16-136-47L223 244q-46-23-73-48-18-18-29-36-8-12-6-20Z" />
          </g>
          <g strokeWidth="1.35">
            <path d="m156 131 10-6 17 6-7 8Z" />
            <path d="m179 140 7-8 9 4-5 11Z" />
            <path d="m193 148 5-10 10 5-.5 7Z" />
          </g>
          <g strokeWidth="1.15">
            <path d="M121 138q6 15 32 28m5-4 4-1" />
            <path d="m242 144 15 6q6 3 5 10l-8 36q-1 6-5 5l-13-6q-4-2-3-7l7-21q3-10 2-23Z" />
            <path d="m246 168 5 2m374 230 9 5q2 1 4-3l9-19" />
            <path d="M654 322q5-7 13-12l126-85m-32 98 52-87" />
            <path d="m233 253 54 32m-28 4 5-21" />
          </g>
          <g fill="currentColor" stroke="none">
            {[...Array(27).keys()].map((index) => (
              <rect
                key={index}
                x={index * 10.1}
                y="0"
                width="4.3"
                height="8"
                rx="1.8"
                transform="translate(273 181) rotate(28)"
              />
            ))}
          </g>
          <path d="M211 244q8-3 14 3 5 7 0 21-5 13-15 13-11 0-13-11-2-16 14-26Z" />
          <path
            d="M682 389q13 2 25 6l163 36 18 7-183-25-31-7Z"
            fill="var(--surface)"
          />
          <path d="m694 396 170 36" strokeWidth="1" />
          <path
            d="M451 303q17 3 28 6l163 26 152 27 38 5q12 1 20-6l45-34 9-1-40 48q-7 8-21 8l-135-12-89-6-76-11-55-1-24-9Z"
            fill="var(--surface)"
          />
          <path
            d="M486 316q76 12 139 24l160 25 43 5m-276-20 57 8 76 7m-167-19 18 15-6-12m91 14 27 17-11-16"
            strokeWidth="1.35"
          />
          <path
            d="M411 277q25 4 45 15l24 17 34 10-1 6-46-8-34-18Z"
            fill="var(--surface)"
          />
          <path
            d="M389 275q10-2 19 2l40 18q21 10 25 22 3 14-4 25-6 10-17 10-27-10-66-30-13-6-15-13-3-19 9-30Z"
            fill="var(--surface)"
          />
          <path d="M389 277q11-4 15 4 5 9-1 24-5 12-14 15-11 3-16-6-5-10 2-24 5-10 14-13Z" />
          <path d="M402 312q26 12 62 29m-7-40q13 16 5 31" strokeWidth="1.15" />
          <g strokeWidth="1.25">
            <path
              d="M263 178l252 134M230 184l-30-14m-53-6q20 13 43 21"
              opacity=".62"
            />
            <path
              d="M320 168l-3 15m74 23-5 15M283 277l21-54m23 74 17-44M642 338l-8 13"
              opacity=".45"
            />
            <path d="M497 321l326 55q18 3 30-7l42-35m-189 20 7 11m-73-22 8 18m-72-31 6 21m193 14 3 10" />
            <path d="M674 318l115-75-45 75m-46 13 46-13" opacity=".5" />
            <path d="M412 286q10 10 2 28l-9 13M419 290q9 11 0 28" />
          </g>
          <g strokeWidth="1.3">
            <path d="M395 281q-10 3-16 17-5 12 0 17M217 247q-8 2-13 13-5 10 0 15" />
            <ellipse
              cx="388"
              cy="298"
              rx="3.5"
              ry="5"
              transform="rotate(23 388 298)"
            />
            <ellipse
              cx="212"
              cy="263"
              rx="3"
              ry="4"
              transform="rotate(23 212 263)"
            />
          </g>
        </g>
        <g className="topic subject-010">
          <path
            className="leader"
            pathLength="1"
            d="M300 60H305Q314 60 314 69V553Q314 564 325 564H347"
          />
          <g className="feature">
            <g transform="translate(359 519)">
              <path className="wave" d="M-9-9q9-9 18 0" />
              <path className="wave" d="M-16-16q16-16 32 0" />
              <path className="wave" d="M-23-23q23-23 46 0" />
            </g>
            <path
              d="M323 547V461H654v32H866V652M323 581v71"
              className="guide"
            />
            <path d="M323 461H654v32H866" />
            <text className="legend" x="361" y="450">
              CTR
            </text>
          </g>
          <circle className="pin" cx="347" cy="564" r="4.5" />
        </g>
        <g className="topic subject-021">
          <path
            className="leader"
            pathLength="1"
            d="M300 160H329L384 215H471"
          />
          <g className="feature">
            <g transform="translate(567 215)" strokeWidth="1.7">
              <rect
                className="glass"
                x="-96"
                y="-49"
                width="192"
                height="98"
                rx="14"
              />
              <path d="M-45-24q5-7 62 1l17 4-55 2-23 1q-6-4-1-8ZM-45 24q5 7 62-1l17-4-55-2-23-1q-6 4-1 8Z" />
              <path d="M-41 0h95m-95 0 11-4 10-10 38 6 26-4 2 6 8 6m-95 0 11 4 10 10 38-6 26 4 2-6 8-6" />
              <path d="M-29-17v34m4-32v30m8-24V9m6-17V8m6-14V6m6-11V5m25-10V5m6-12V7m6-12V5" />
              <path
                className="air"
                d="M-85-39q16 4 29 18t24 9M-85 39q16-4 29-18t24-9M-85 0h39"
              />
              <path
                className="jet"
                d="M25-15q31 6 59 6M25 15q31-6 59-6M57 0h29"
                strokeDasharray="10 5"
              />
            </g>
            <path className="guide" d="M567 264V352L533 386" />
            <ellipse
              cx="0"
              cy="0"
              rx="14"
              ry="20"
              transform="translate(525 401) rotate(23)"
            />
          </g>
          <circle className="pin" cx="471" cy="215" r="4.5" />
        </g>
        <g className="topic subject-022">
          <path
            className="leader"
            pathLength="1"
            d="M300 260H317L380 197H447"
          />
          <g className="feature">
            <path className="guide" d="M458 231 375 286" />
            <circle cx="375" cy="286" r="4" className="glass" />
            <g transform="translate(505 197)">
              <circle className="glass" r="58" />
              <circle r="39" strokeWidth="1.4" />
              <g className="bank">
                <path
                  d="M-39 0h78m-50-11h22m-18-9H7M-11 11h22m-18 9H7"
                  strokeWidth="1.65"
                />
                <path d="M-4-31 0-37 4-31Z" fill="currentColor" />
              </g>
              {[-90, -60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60, 90].map(
                (angle) => {
                  return (
                    <path
                      key={angle}
                      d={angle % 30 ? "M0-46v4" : "M0-50v8"}
                      transform={`rotate(${angle})`}
                      strokeWidth="1.7"
                    />
                  );
                },
              )}
              <path d="M-30 0h17v6M30 0H13v6M-2 0h4" strokeWidth="3.5" />
              <path d="M-14 46q14 6 28 0" strokeWidth="1.5" />
              <circle cy="49" r="2" fill="currentColor" />
            </g>
          </g>
          <circle className="pin" cx="447" cy="197" r="4.5" />
        </g>
        <g className="topic subject-031">
          <path
            className="leader"
            pathLength="1"
            d="M300 360H304Q313 360 313 369V385L324 396"
          />
          <g className="feature">
            <g transform="translate(575 416) rotate(27)">
              <path
                className="guide"
                d="M-233-24V96M0 13v93M-233 0H-15m30 0h46"
              />
              <path
                d="M-233 96H0m0-9v18m-223-14-10 5 10 5m213-10 10 5-10 5"
                strokeWidth="1.65"
              />
              <text className="legend" x="-114" y="114">
                ARM
              </text>
            </g>
            <path className="weight" d="M575 430v49m-7-11 7 11 7-11" />
            <g transform="translate(575 416)">
              <circle className="glass" r="12" />
              <path
                d="M-12 0A12 12 0 0 1 0-12V0Zm12 0H12A12 12 0 0 1 0 12Z"
                fill="currentColor"
              />
              <text className="legend" x="21" y="-17">
                CG
              </text>
            </g>
          </g>
          <circle className="pin" cx="324" cy="396" r="4.5" />
        </g>
        <g className="topic subject-032">
          <path
            className="leader"
            pathLength="1"
            d="M300 460H391L516 585V630"
          />
          <g className="feature">
            <path d="M762 680H648Q596 680 516 630L411 521" className="route" />
            <path d="m414 537-3-16 16 3M516 639v40h-94" strokeWidth="1.7" />
            {[
              [701, 680, "V₁"],
              [618, 676, "Vᵣ"],
              [516, 630, "V₂"],
            ].map(([x, y, label]) => {
              return (
                <g key={label} transform={`translate(${x} ${y})`}>
                  <circle r="5" className="glass" />
                  <text className="legend" x="19" y="-16">
                    {label}
                  </text>
                </g>
              );
            })}
          </g>
          <circle className="pin" cx="516" cy="630" r="4.5" />
        </g>
        <g className="topic subject-033">
          <path
            className="leader"
            pathLength="1"
            d="M300 560H305Q314 560 314 551V249L345 218H390"
          />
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
          </g>
          <circle className="pin" cx="390" cy="218" r="4.5" />
        </g>
        <g className="topic subject-040">
          <path
            className="leader"
            pathLength="1"
            d="M300 660H305Q314 660 314 651V225L351 188H443"
          />
          <g className="feature">
            <path className="guide" d="M455 222 375 286" />
            <circle className="glass" cx="375" cy="286" r="4" />
            <g transform="translate(495 188)">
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
          <circle className="pin" cx="443" cy="188" r="4.5" />
        </g>
        <g className="topic subject-050">
          <path
            className="leader"
            pathLength="1"
            d="M900 70H894Q884 70 884 60V26Q884 16 874 16H672L636 52"
          />
          <g className="feature">
            <g className="rain" strokeWidth="1.7" strokeDasharray="12 10">
              <path d="M406 129l-18 34m62-34-18 34m62-34-18 34m62-34-18 34" />
              <path
                d="M428 129l-14 27m58-27-14 27m58-27-14 27"
                strokeDashoffset="11"
              />
            </g>
            <path
              d="M565 126 536 166h19l-16 37 41-53h-21l19-24Z"
              className="lightning"
              fill="currentColor"
            />
            <path
              d="M637 116q43-1 65 21m-66-9q25 0 41 13m-42-1q15 1 22 7"
              strokeWidth="1.6"
            />
          </g>
          <circle className="pin" cx="636" cy="52" r="4.5" />
        </g>
        <g className="topic subject-061">
          <path
            className="leader"
            pathLength="1"
            d="M900 185H838L803 220H771"
          />
          <g className="feature">
            <g transform="translate(710 220)">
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
            <path className="guide" d="M666 262 548 344" />
            <circle cx="548" cy="344" r="4" className="glass" />
          </g>
          <circle className="pin" cx="771" cy="220" r="4.5" />
        </g>
        <g className="topic subject-062">
          <path
            className="leader"
            pathLength="1"
            d="M900 300H895Q885 300 885 310V607L858 634"
          />
          <g className="feature">
            <path className="route" d="M799 102 548 344" strokeWidth="1.65" />
            {[
              [799, 102, 226],
              [548, 344, 406],
            ].map(([x, y, angle]) => {
              return (
                <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
                  <path className="wave" d="M-9-15q9-6 18 0" />
                  <path className="wave" d="M-16-26q16-11 32 0" />
                  <path className="wave" d="M-23-37q23-15 46 0" />
                </g>
              );
            })}
            <circle cx="548" cy="344" r="4" className="glass" />
            <circle cx="799" cy="102" r="4" className="glass" />

            <path className="route" d="M829 596 695 497" strokeWidth="1.65" />
            {[
              [829, 596, 306],
              [695, 497, 486],
            ].map(([x, y, angle]) => {
              return (
                <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
                  <path className="wave" d="M-9-15q9-6 18 0" />
                  <path className="wave" d="M-16-26q16-11 32 0" />
                  <path className="wave" d="M-23-37q23-15 46 0" />
                </g>
              );
            })}
            <circle cx="695" cy="497" r="4" className="glass" />
            <path d="M690 489l5 8 6-7" className="glass" />
            <circle cx="829" cy="596" r="4" className="glass" />
          </g>
          <circle className="pin" cx="858" cy="634" r="4.5" />
        </g>
        <g className="topic subject-070">
          <path
            className="leader"
            pathLength="1"
            d="M900 415H895Q885 415 885 425V695Q885 705 875 705H763L751 693"
          />
          <g className="feature">
            <path className="route" d="M856 518 526 654" />
            <path d="m533 642-7 12 14 2" />
            <g transform="translate(754 560) rotate(-22)" className="glass">
              <path d="M-50 0q1-4 12-6h17L3-27h8L1-6l34 2 13-9h6L50 0l4 13h-6L35 4 1 6l10 21H3L-21 6h-17Q-49 4-50 0Z" />
            </g>
            <path
              d="M410 638h44m-38-5v10m12-10v10m12-10v10m12-10v10"
              strokeWidth="2"
            />
            <path
              className="wave"
              d="M821 675h24m-24 10h24m5-10h18m-18 10h18"
            />
          </g>
          <circle className="pin" cx="751" cy="693" r="4.5" />
        </g>
        <g className="topic subject-081">
          <path className="leader" pathLength="1" d="M900 530H886L850 566" />
          <g className="feature">
            <path d="M645 436 742 520" className="guide" />
            <circle cx="645" cy="436" r="4" className="glass" />
            <path
              className="air"
              d="M620 406c14 6 28 5 41 20s19 20 31 27M648 410c14 6 28 5 41 20s19 20 31 27M676 414c14 6 28 5 41 20s19 20 31 27"
            />
            <g transform="translate(786 566)">
              <circle className="glass" r="64" />
              <path d="M-41 5c0-10 15-15 32-15 16 0 43 7 53 12-19-1-39 6-61 7-14 1-24 0-24-4Z" />
              <path
                className="air"
                d="M-47-33q17-7 33-7c19 0 31 5 59 9M-55-14c18-1 20-12 44-12 28 0 39 13 67 15M-56 17q19 0 29 4 12 4 30 1l53-6M-44 36q22 5 44 3l44-6"
              />
              <path d="M0-5v-28m-5 6 5-6 5 6" strokeWidth="1.65" />
            </g>
          </g>
          <circle className="pin" cx="850" cy="566" r="4.5" />
        </g>
        <g className="topic subject-090">
          <path
            className="leader"
            pathLength="1"
            d="M900 645H895Q885 645 885 655V695Q885 705 875 705H325Q315 705 315 695V546L342 519H359"
          />
          <g className="feature">
            <path d="m477 401 3 10 5 2-2-9" className="glass" />
            <path className="route" d="M359 519 482 412" strokeWidth="1.65" />
            {[
              [359, 519, 49],
              [482, 412, 229],
            ].map(([x, y, angle]) => {
              return (
                <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
                  <path className="wave" d="M-9-15q9-6 18 0" />
                  <path className="wave" d="M-16-26q16-11 32 0" />
                  <path className="wave" d="M-23-37q23-15 46 0" />
                </g>
              );
            })}
            <circle cx="482" cy="412" r="4" className="glass" />
          </g>
          <circle className="pin" cx="359" cy="519" r="4.5" />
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
