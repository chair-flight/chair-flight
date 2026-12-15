import { createLink } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "../../utils/cn";
import { CardForContentNavigation } from "../base/card-for-content-navigation";
import { A320AirConditioningPressurisationAndVentilation } from "../outlines/chapter-a320-01-air-conditioning-pressurisation-and-ventilation";
import { A320AutomaticFlight } from "../outlines/chapter-a320-02-automatic-flight";
import { A320Communications } from "../outlines/chapter-a320-03-communications";
import { A320Electrical } from "../outlines/chapter-a320-04-electrical";
import { A320Equipment } from "../outlines/chapter-a320-05-equipment";
import { A320FireProtection } from "../outlines/chapter-a320-06-fire-protection";
import { A320FlightControls } from "../outlines/chapter-a320-07-flight-controls";
import { A320Fuel } from "../outlines/chapter-a320-08-fuel";
import { A320Hydraulics } from "../outlines/chapter-a320-09-hydraulics";
import { A320IceAndRainProtection } from "../outlines/chapter-a320-10-ice-and-rain-protection";
import { A320Indications } from "../outlines/chapter-a320-11-indications";
import { A320LandingGear } from "../outlines/chapter-a320-12-landing-gear";
import { A320Lights } from "../outlines/chapter-a320-13-lights";
import { A320Navigation } from "../outlines/chapter-a320-14-navigation";
import { A320Oxygen } from "../outlines/chapter-a320-15-oxygen";
import { A320Pneumatics } from "../outlines/chapter-a320-16-pneumatics";
import { A320Apu } from "../outlines/chapter-a320-17-apu";
import { A320Doors } from "../outlines/chapter-a320-18-doors";
import { A320PowerPlant } from "../outlines/chapter-a320-19-power-plant";
import type { LinkProps } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

export type A320ContentNavigationChapterId = keyof typeof chapterLayout;

const CardForContentNavigationLink = createLink(CardForContentNavigation);

const chapterLayout = {
  "01": {
    icon: A320AirConditioningPressurisationAndVentilation,
    side: "left",
    y: 37,
  },
  "02": { icon: A320AutomaticFlight, side: "left", y: 109 },
  "03": { icon: A320Communications, side: "left", y: 181 },
  "04": { icon: A320Electrical, side: "left", y: 252 },
  "05": { icon: A320Equipment, side: "left", y: 324 },
  "06": { icon: A320FireProtection, side: "left", y: 396 },
  "07": { icon: A320FlightControls, side: "left", y: 468 },
  "08": { icon: A320Fuel, side: "left", y: 539 },
  "09": { icon: A320Hydraulics, side: "left", y: 611 },
  "10": { icon: A320IceAndRainProtection, side: "left", y: 683 },
  "11": { icon: A320Indications, side: "right", y: 37 },
  "12": { icon: A320LandingGear, side: "right", y: 118 },
  "13": { icon: A320Lights, side: "right", y: 198 },
  "14": { icon: A320Navigation, side: "right", y: 279 },
  "15": { icon: A320Oxygen, side: "right", y: 360 },
  "16": { icon: A320Pneumatics, side: "right", y: 441 },
  "17": { icon: A320Apu, side: "right", y: 522 },
  "18": { icon: A320Doors, side: "right", y: 602 },
  "19": { icon: A320PowerPlant, side: "right", y: 683 },
} as const;

export const ContentNavigationForA320: FC<{
  chapters: {
    id: A320ContentNavigationChapterId;
    label: string;
    numberOfQuestions: number;
    to: LinkProps;
  }[];
  className?: string;
}> = ({ chapters, className }) => {
  const [hovered, setHovered] = useState<A320ContentNavigationChapterId>();
  const [focused, setFocused] = useState<A320ContentNavigationChapterId>();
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
        strokeWidth=".9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "a320-map",
          "pointer-events-none absolute inset-y-0 left-1/4 hidden",
          "h-full w-1/2 overflow-visible text-accent xl:block",
          active && `active is-${active}`,
        )}
      >
        <style>{`
          .a320-map {
            --lit: color-mix(in srgb, currentColor 68%, var(--ink, #132235));
          }
          .a320-map .system { display: none }
          .a320-map.is-01 .chapter-01,
          .a320-map.is-02 .chapter-02,
          .a320-map.is-03 .chapter-03,
          .a320-map.is-04 .chapter-04,
          .a320-map.is-05 .chapter-05,
          .a320-map.is-06 .chapter-06,
          .a320-map.is-07 .chapter-07,
          .a320-map.is-08 .chapter-08,
          .a320-map.is-09 .chapter-09,
          .a320-map.is-10 .chapter-10,
          .a320-map.is-11 .chapter-11,
          .a320-map.is-12 .chapter-12,
          .a320-map.is-13 .chapter-13,
          .a320-map.is-14 .chapter-14,
          .a320-map.is-15 .chapter-15,
          .a320-map.is-16 .chapter-16,
          .a320-map.is-17 .chapter-17,
          .a320-map.is-18 .chapter-18,
          .a320-map.is-19 .chapter-19 { display: inline }
          .a320-map .airframe { transition: opacity .16s }
          .a320-map.active .airframe { opacity: .48 }
          .a320-map .system { color: var(--lit); stroke: currentColor }
          .a320-map .highlight { stroke-width: 1.5 }
          .a320-map .flow { stroke-width: 1.35; stroke-dasharray: 4 4 }
          .a320-map .wave { stroke-width: 1.2 }
          .a320-map .pin { fill: var(--paper, white); stroke-width: 2 }
          .a320-map .instrument { stroke-width: 1.75 }
          .a320-map .glass { fill: var(--paper, white); stroke-width: 2 }
          .a320-map .command { stroke-width: 3 }
          .a320-map .intake { stroke-width: 1.1; stroke-dasharray: 6 6 }
          .a320-map .exhaust { stroke-width: 1.3; stroke-dasharray: 10 5 }
          .a320-map .legend { fill: currentColor; stroke: none; font: 600 13px ui-monospace, monospace; text-anchor: middle }

          .a320-map.is-09 .green { color: light-dark(#087b52, #52d4a0); stroke: currentColor }
          .a320-map.is-09 .blue { color: light-dark(#1565c0, #65b6ff); stroke: currentColor }
          .a320-map.is-09 .yellow { color: light-dark(#975f00, #f8c354); stroke: currentColor }
          .a320-map.is-13 .wave { animation-duration: 1.15s }

          @media (prefers-reduced-motion: no-preference) {
            .a320-map.active .airframe { transition-delay: .4s }
            .a320-map .leader { stroke-dasharray: 1 1; animation: a320-trace .4s cubic-bezier(.36,0,.4,1) both }
            .a320-map .pin { animation: a320-lock .32s .4s both }
            .a320-map .system:not(.connector) { animation: a320-reveal .24s .42s both }
            .a320-map.is-02 .command { animation: a320-capture 1.2s .55s cubic-bezier(.16,.88,.38,1.25) both }
            .a320-map.is-11 .dial { animation: a320-sweep 1s .55s ease-out both }
            .a320-map .flow { animation: a320-flow .42s .42s linear infinite }
            .a320-map .intake { animation: a320-intake .52s .42s linear infinite }
            .a320-map .exhaust { animation: a320-exhaust .22s .42s linear infinite }
            .a320-map .wave { animation: a320-beacon 1.6s .42s ease-in-out infinite }
          }
          @media (prefers-reduced-motion: reduce) {
            .a320-map .airframe { transition: none }
          }

          @keyframes a320-trace { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
          @keyframes a320-lock { from { opacity: 0; transform: scale(2.2) } to { opacity: 1; transform: scale(1) } }
          @keyframes a320-reveal { from { opacity: 0 } to { opacity: 1 } }
          @keyframes a320-flow { to { stroke-dashoffset: -8 } }
          @keyframes a320-intake { to { stroke-dashoffset: -12 } }
          @keyframes a320-exhaust { to { stroke-dashoffset: -15 } }
          @keyframes a320-beacon { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
          @keyframes a320-capture { from { transform: translate(-12px,10px) } to { transform: translate(0,0) } }
          @keyframes a320-sweep { from { transform: rotate(-105deg) } to { transform: rotate(0) } }
        `}</style>

        <g transform="translate(600 71) scale(1.7)">
          <g className="airframe">
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <g fill="var(--paper, white)">
                  <path d="M43 105q1-3 9-3t9 3l.8 12q.4 10-3.1 16l-4.1 6.5h-5.3l-4-7Q42 124 43 105Z" />
                  <path d="M16 119q42 20 85 43l43 23q5 2.5 8 6.6l6.5 9.7.7 6.2-5.6-4.8q-2.8-2.4-6.3-3.6L62 171q-5-1.6-10-1.5l-36 1.1Z" />
                  <path d="M10 287.8 52 315q3 1.8 3.8 4.5l1 7.8-48-14.9Z" />
                </g>
                <g strokeWidth=".54">
                  <path
                    d="M19 143 50 146 117 174M19 150H51M52 139l-1 18M86 159l2 5M112 173l2 6"
                    opacity=".56"
                  />
                  <path
                    d="M51 114h2l2 22-3 7-3-7Z"
                    fill="var(--paper, white)"
                  />
                  <path d="M48 117h-3m3 2h-3m3 2h-3M56 117h3m-3 2h3m-3 2h3" />
                  <path d="M43 106q8-2.4 18 0m-18 5q9-2 18.5.2m-18 11.6q5-1 9-.7" />
                  <path d="m18 125 23 10m21 10.1 81 42.8m-60-35.3-2.3 4m28.2 9.7-2 3.9m27 9.5-2 3.1m17.3 4.8 4 9.7 4.8 6.3" />
                  <path d="M18 158.3 52 157q6-.3 12 2l49 18.6 1.6 7.4-53-17.5q-5-1.5-10.7-1.4l-32 1.1Zm97.7 20.1 26 10.6 2.5 6.7-27-9.2Z" />
                  <path d="m22 150 27 .3 2 5.2-29 .7Zm33 .6 10 2.2 2.4 5.8-10.7-3.3Zm14 4 10.5 4 2.2 5.3-10.8-3.7Zm14.1 5.3 10.5 4.1 2.1 5.2-10.6-3.8Zm14 5.5 10 4 2 5-10-3.7Z" />
                  <path d="M38.8 165.8q1-1.5 2 .3l1.2 7.4q0 2.7-1.2 4-1.2-1.9-1.6-4.8Zm27.7 4.5q1-1.4 1.8.2l1.1 6.8q0 2.7-1 3.6-1.5-2.1-1.5-4.4Zm27 8.6q.9-1.4 1.7.2l1.2 6q.1 2.6-.9 3.5-1.5-1.9-1.6-4.1Z" />
                  <path d="m10.5 306.7 38.6 13.6 2.7 5m-38.4-31.7 36.1 23.1" />
                </g>
              </g>
            ))}
            <path
              fill="var(--paper, white)"
              d="M0 0c-6.2 0-12.1 9.4-15.2 21.3-2 7.6-3 16.3-3 29.5v187c0 12.6-1.5 20.4.3 32.8 2.6 17 7.2 35.9 12.1 53.1 1.7 6.2 3.8 13.3 5.8 14.6 2-1.3 4.1-8.4 5.8-14.6 4.9-17.2 9.5-36.1 12.1-53.1 1.8-12.4.3-20.2.3-32.8v-187c0-13.2-1-21.9-3-29.5C12.1 9.4 6.2 0 0 0Z"
            />
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`} strokeWidth=".54">
                <path d="M1 13l5 1.5 2.6 4-7.6-2ZM7.6 15.3l3.3 2.5 2.3 5-3.6-3.5ZM12.4 20.3l1.8 2.5 1.2 4.8-2.1-3.5Z" />
                <path d="M14 30q-5-4-13-4m16.1 8.4-2.8-.5-.4 7.3 3.3.2m-.1 98.9h-3v5.3h3Zm0 8.8h-3v5.2h3ZM16 259l-3.3.7.9 7 3.3-.5" />
                <path d="M18.1 115q4.7 13.3 4.6 29.9v20q-.3 11-4.5 18m-2.1 66.4q-1.1 24.9-9.4 53.8" />
                <path
                  d="M17 48v77m0 39v83"
                  strokeDasharray="1.45 3.35"
                  strokeWidth="1.35"
                />
                <path
                  d="M0 10Q8 10 13.3 16M0 32Q11 32 17 36M0 260H14L16 264M0 312H9"
                  opacity=".6"
                />
                <path d="M0 73l1 5-1 7M0 212l1 5-1 7" fill="currentColor" />
              </g>
            ))}
            <path d="M0 249c-1.4 8.9-2.5 22.7-2.4 34.8l1.3 44.6L0 339l1.1-10.6 1.3-44.6C2.5 271.7 1.4 257.9 0 249Z" />
            <path d="M0 268v62" strokeWidth=".45" />
          </g>

          <g key={active}>
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <g className="system chapter-01">
                  <path d="M3 129h11v18H3zM4 132l9 3-9 4 9 4-9 2" />
                  <path
                    className="flow"
                    d="M8 129V119H0M0 115H10V22M10 115V253"
                  />
                  {[23, 49, 73, 97, 140, 164, 188, 212, 236].map((y) => (
                    <path key={y} d={`M10 ${y}q-7-3-7 5m-2-2 2 2 2-3`} />
                  ))}
                  <path d="M0 32H15M0 151H15M0 264H14" strokeDasharray="1 2" />
                </g>

                <path
                  className="system highlight chapter-02 chapter-10 chapter-15"
                  d="M1 13l5 1.5 2.6 4-7.6-2ZM7.6 15.3l3.3 2.5 2.3 5-3.6-3.5ZM12.4 20.3l1.8 2.5 1.2 4.8-2.1-3.5Z"
                />

                <g className="system chapter-03">
                  <path d="M0 72q2 2 1.8 7L0 87ZM0 212q2 2 1.8 7L0 227ZM0 249q2.6 16 2.4 35H0Z" />
                  {[0, 1, 2].map((i) => (
                    <path
                      key={i}
                      className="wave"
                      style={{ animationDelay: `${0.42 + i * 0.2}s` }}
                      d={`M${6 + i * 6} ${73 - i * 4}q${5 + i * 4} ${6 + i * 4} 0 ${12 + i * 8}M${6 + i * 6} ${213 - i * 4}q${5 + i * 4} ${6 + i * 4} 0 ${12 + i * 8}`}
                    />
                  ))}
                </g>

                <path
                  className="system highlight chapter-04 chapter-06 chapter-16 chapter-19"
                  d="M43 105q1-3 9-3t9 3l.8 12q.4 10-3.1 16l-4.1 6.5h-5.3l-4-7Q42 124 43 105Z"
                />
                <g className="system chapter-04">
                  <circle cx="52" cy="119" r="5" fill="var(--paper)" />
                  <path d="M49 119q1-4 3 0t3 0M3 50h10v6H3Z" />
                  <path className="flow" d="M52 124V137L8 146V56" />
                  <path d="M8 50v-5H3v-6h10v6H8" />
                </g>

                <g className="system chapter-05">
                  <path d="M2 23h6v5H2ZM2 33h11v6H2ZM2 258h11v7H2Z" />
                  {[...Array(28).keys()].map((i) => (
                    <path
                      key={i}
                      d={`M3 ${45 + 7.5 * i}v4h11v-4m-3.7 0v4m-3.6 0v4`}
                    />
                  ))}
                </g>

                <g className="system chapter-06">
                  <path d="M0 62H11V118H0M0 180H11V239H0M0 40H10V53H0" />
                  <path
                    d="M46 109q6-2 12 0l.6 12q0 7-5 13h-3q-5-7-5-13Z"
                    strokeDasharray="2 2"
                  />
                  {[83, 106, 192, 210, 228].map((y) => (
                    <circle
                      key={y}
                      className="wave"
                      cx="5"
                      cy={y}
                      r="2"
                      fill="currentColor"
                    />
                  ))}
                </g>

                <g className="system highlight chapter-07">
                  <path d="M18 120.5 41 131.5V135l-23-10ZM62 141.5 82 152l-2 3.8-18-10.8Z" />
                  <path d="M18 158.3 52 157q6-.3 12 2l49 18.6 1.6 7.4-53-17.5q-5-1.5-10.7-1.4l-32 1.1ZM52 157v9" />
                  <path d="M115.7 178.4l26 10.6 2.5 6.7-27-9.2ZM10.5 306.7 49.1 320.3l2.7 5L9 312.4ZM0 268h2.2v16L.6 330H0Z" />
                </g>
                <path
                  className="system highlight chapter-07 chapter-10"
                  d="M84 153 108 165.8l-1.9 3.7-24-12.8ZM110 166.8l23.4 12.5-1.8 3.4-23.4-12.3ZM135.4 180.4l8.6 4.6-.7 3.5-9.7-5Z"
                />
                <g className="system highlight chapter-07 chapter-09">
                  <path
                    className="green"
                    d="M22 150l27 .3 2 5.2-29 .7ZM97.1 165.4l10 4 2 5-10-3.7Z"
                  />
                  <path
                    className="yellow"
                    d="M55 150.6l10 2.2 2.4 5.8-10.7-3.3ZM83.1 159.9l10.5 4.1 2.1 5.2-10.6-3.8Z"
                  />
                  <path
                    className="blue"
                    d="M69 154.6l10.5 4 2.2 5.3-10.8-3.7Z"
                  />
                </g>

                <g className="system chapter-08">
                  <path
                    d="M0 125H17V149H0M17 125 61 146 96 164v6L52 153H17ZM96 164l31 16v4L96 170ZM127 180l12 6v3.5L127 184Z"
                    strokeWidth="1.25"
                  />
                  <path d="M0 138H35L52 146V122M9 138v-6M25 138v-6M32 138v6" />
                  <path className="flow" d="M92 165 52 149V119" />
                  <path d="M93 163l-4 1 2 3M49 124l3-5 3 5" />
                  <g fill="var(--paper)">
                    <circle cx="9" cy="132" r="2.6" />
                    <circle cx="25" cy="132" r="2.6" />
                    <circle cx="32" cy="144" r="2.6" />
                  </g>
                  <path d="M9 130v4m16-4v4m7 8v4" />
                </g>

                <g className="system chapter-10">
                  <path
                    d="M43 105q1-3 9-3t9 3l.2 6q-9-2-18.4 0Z"
                    strokeWidth="1.6"
                  />
                  <path
                    className="flow"
                    d="M52 118V106M52 118v18l30 19 61 32"
                  />
                  <path d="M16 23l4-3m-3 7l4-2m-4 6 4-1" strokeWidth="1.5" />
                </g>

                <g className="system chapter-12">
                  <path
                    d="M0 40h5M0 171H27M23 171V161M0 48V40"
                    strokeWidth="1.6"
                  />
                  <g fill="var(--paper)" strokeWidth="1.4">
                    <rect x="1.2" y="35" width="4.4" height="10" rx="1.8" />
                    <rect x="16" y="163" width="5.5" height="16" rx="2.5" />
                    <rect x="25" y="163" width="5.5" height="16" rx="2.5" />
                  </g>
                  <path
                    d="M18.8 166v10m9-10v10M5 163q-4 8 0 16M5 171a18 18 0 0 1 18-18"
                    strokeDasharray="2 2"
                  />
                </g>

                <g className="system chapter-13">
                  <path d="M21 127 22 92q8-2 16 3Z" strokeWidth=".7" />
                  <path className="wave" d="M21 127l5-30" />
                  <circle cx="21" cy="127" r="2.4" fill="currentColor" />
                  <path
                    className="wave"
                    d="M156 191v5m0 10v5m-10-10h5m10 0h5"
                  />
                  <circle
                    cx="156"
                    cy="201"
                    r="2.8"
                    fill={side === 1 ? "#10b981" : "#f87171"}
                  />
                </g>

                <g className="system chapter-14">
                  <path d="M0 .4c4 0 8 4.6 11 11.6H0M0 38h9v18H0" />
                  {[12, 21, 30].map((r) => (
                    <path
                      key={r}
                      className="wave"
                      d={`M0 ${7 - r}a${r} ${r} 0 0 1 ${r * 0.866} ${r * 0.5}`}
                    />
                  ))}
                </g>

                <g className="system chapter-15">
                  <path className="flow" d="M7 48V25H3" />
                  <path d="M4 49q3-4 6 0v9q-3 4-6 0Z" />
                  {[...Array(13).keys()].map((i) => (
                    <path key={i} d={`M8 ${67 + i * 15}v4m-2 0h4l2 5H4Z`} />
                  ))}
                </g>

                <g className="system chapter-16">
                  <path d="M0 142H30L52 134V116M44 120l8 5m-23 17v-8M24 134h10v-8H24Z" />
                  <path className="flow" d="M52 116V134L30 142V134" />
                  <circle cx="43" cy="137.3" r="3" fill="var(--paper)" />
                  <path d="M40 138.4l6-2.2" />
                </g>

                <path
                  className="system highlight chapter-18"
                  d="M17.1 34.4l-3.9-.5-.4 7.3 4.3.2ZM17.1 140.3h-4v5.3h4ZM17.1 149.1h-4v5.2h4ZM16 259l-4 .7.9 7 3.8-.5Z"
                />
                <path
                  className="system chapter-18"
                  d="M17 34h10v7H17M16 259h10v7H16M17 141h6m-6 10h6"
                  strokeDasharray="2 2"
                />

                <g className="system chapter-19">
                  <path
                    className="intake"
                    d="M32 61C32 81 45 85 45 104M42 57C42 82 48.5 84 48.5 103M52 52V103M62 57C62 82 55.5 84 55.5 103M72 61C72 81 59 85 59 104"
                  />
                  <path d="M44 106Q52 104 60 106M46 107v14q0 7 3 12M58 107v14q0 7-3 12M52 105l3 9v9l-3 14-3-14v-9Z" />
                  <path
                    className="exhaust"
                    d="M47 132C47 147 48 158 48 181M52 139.5V192M57 132C57 147 56 158 56 181"
                  />
                </g>
              </g>
            ))}

            <g className="system chapter-01">
              <path d="M-5 112h10v8H-5ZM-4 116h8m-4-3v6" />
              <path className="flow" d="M0 246v17q0 10 12 10h20" />
              <path d="M27 270l5 3-5 3" />
            </g>
            <g className="system chapter-04 chapter-06 chapter-16 chapter-17">
              <path d="M-8 310H8L4 328l-4 10-4-10Z" strokeWidth="1.4" />
            </g>
            <g className="system chapter-08 chapter-16">
              <path d="M-7 146V311" strokeDasharray="2 3" />
            </g>
            <g className="system chapter-08">
              <path d="M-7 146v-8" />
              <circle cy="138" r="3" fill="var(--paper)" />
              <path d="M0 135v6" />
            </g>
            <g className="system chapter-09">
              <path
                className="green flow"
                d="M-52 120V140L-11 149V171H-23M-11 149V292L-30 313M-11 171H23"
              />
              <path
                className="yellow flow"
                d="M52 120V140L11 149V40M11 149V292L30 313"
              />
              <path
                className="blue flow"
                d="M0 145V316M0 145H-34L-74 160M0 145H34L74 160"
              />
              <g strokeWidth="1.6" fill="var(--paper)">
                <circle className="green" cx="-52" cy="120" r="4" />
                <circle className="blue" cy="145" r="4" />
                <circle className="yellow" cx="52" cy="120" r="4" />
              </g>
            </g>
            <g className="system chapter-13" fill="currentColor">
              <circle className="wave" cy="116" r="3" />
              <circle className="wave" cy="335" r="2" />
            </g>
            <g className="system chapter-16">
              <path d="M-7 146v-4" />
              <circle cy="142" r="3" fill="var(--paper)" />
              <path d="M0 139v6" />
            </g>
            <g className="system chapter-17">
              <path
                className="intake"
                d="M-29 282Q-27 300-11 300H0V310M-30 292Q-22 304-11 304H-4V310"
              />
              <path d="M-6 315H6m-11 5H5m-8 5h6" />
              <path className="exhaust" d="M-2 337v24M2 337v24" />
            </g>
            <path
              className="system highlight chapter-18"
              d="M16 58h-6v15h6ZM16 216h-6v15h6ZM15 239h-5v7h5Z"
            />
          </g>
        </g>

        {[
          ["01", "M300 37H445L529 121H552", "583 154.3"],
          ["02", "M300 109H540", "591.5 98.2"],
          ["03", "M300 181H503L525 203.6", "600 203.6"],
          ["04", "M300 252H449L490 293", "511.6 293"],
          ["05", "M300 324H345L463 206H527", "584.7 148.35"],
          [
            "06",
            "M300 396H307Q315 396 315 404V436Q315 446 325 446H553",
            "584.7 414.4",
          ],
          ["07", "M300 468H348L427 389", "427 375.3"],
          ["08", "M300 539H379L459 459V370", "484.4 339.6"],
          ["09", "M300 611H307Q315 611 315 603V354L394 275", "496 275"],
          [
            "10",
            "M300 683H307Q315 683 315 675V340Q315 330 325 330H380",
            "409.6 360",
          ],
          ["11", "M900 37H713L665 85H623", "610.2 98.2"],
          ["12", "M900 118H753L732 139", "608.5 139"],
          ["13", "M900 198H893Q885 198 885 206V393", "865.2 412.7"],
          ["14", "M900 279H853L680 106H623", "600 82.9"],
          ["15", "M900 360H894Q886 360 886 352V268L777 159.4", "611.9 159.4"],
          ["16", "M900 441H892Q885 441 885 434V347L809 271", "703.7 271"],
          ["17", "M900 522H824L719 627", "605.1 627"],
          ["18", "M900 602H741L656 518.1", "625.5 518.1"],
          ["19", "M900 683H893Q885 683 885 675V349L809 273.3", "703.7 273.3"],
        ].map(([id, leader, pin]) => (
          <g
            key={active === id ? `active-${id}` : id}
            className={`system connector chapter-${id}`}
          >
            <path
              className="leader"
              strokeLinecap="butt"
              d={`${leader}L${pin}`}
              pathLength="1"
              strokeWidth="2.2"
            />
            <g transform={`translate(${pin})`}>
              <g className="pin">
                <circle r="6" />
                <circle r="2.5" fill="currentColor" stroke="none" />
              </g>
            </g>
          </g>
        ))}

        <g
          className="system instrument chapter-02"
          transform="translate(447 109)"
        >
          <circle className="glass" r="49" />
          <circle r="39" strokeWidth="1" />
          <path
            d="M-39 0a39 39 0 0 0 78 0Z"
            fill="currentColor"
            fillOpacity=".14"
            stroke="none"
          />
          <path
            d="M-39 0H39M-10-12h20m-16-9h12m-16 33h20m-16 9h12"
            strokeWidth="1.3"
          />
          <path className="command" d="M-28 0H28M0-28V28" />
          <path d="M-33 0h16v6M33 0H17v6M-2 0h4" strokeWidth="4" />
          <path d="M-4-33 0-39 4-33Z" fill="currentColor" />
        </g>

        <g
          className="system instrument chapter-11"
          transform="translate(776 76)"
        >
          <rect
            className="glass"
            x="-74"
            y="-57"
            width="148"
            height="114"
            rx="8"
          />
          <g className="legend">
            <text y="-16">N1</text>
            <text y="31">EGT</text>
          </g>
          {[-39, 39].map((x) => (
            <g key={x} transform={`translate(${x} -21)`}>
              <path d="M-23 0a23 23 0 1 1 46 0" strokeWidth="3.5" />
              <path d="M-18 0h-4M0-18v-4M18 0h4m-36-14-2-2m30 2 2-2" />
              <path
                className="dial"
                d="M0 0 15-16"
                stroke="var(--lit)"
                strokeWidth="2.8"
              />
              <circle r="2.4" fill="currentColor" />
              <g transform="translate(0 60)">
                <path className="dial" d="M0 0L8-18" strokeWidth="2.5" />
                <circle r="2" fill="currentColor" />
              </g>
              <path d="M-22 60a22 22 0 0 1 44 0M-22 60h4m-2-10 4 2M0 38v4m20 8-4 2m2 8h4" />
            </g>
          ))}
        </g>
        <g
          className="system instrument chapter-04"
          transform="translate(784 119)"
        >
          <path d="M-65 33V0M65 33V0M0 33V24M0 12l8 8M-65 12h16m18 0H31m18 0h16M-49 12l14 10M49 12 35 22M-45 0v-34h24M45 0v-34H34L24-44" />
          <path d="M-88 0h46M-21-34h42M42 0h46" strokeWidth="3" />
          {[-65, 0, 65].map((x) => (
            <g key={x} transform={`translate(${x} 45)`}>
              <circle r="12" />
              <path d="M-7 0q3-8 7 0t7 0" />
            </g>
          ))}
          <g className="legend">
            <text x="-72" y="-10">
              AC 1
            </text>
            <text x="72" y="-10">
              AC 2
            </text>
            <text y="-45">AC ESS</text>
            <text x="-65" y="77">
              GEN 1
            </text>
            <text x="65" y="77">
              GEN 2
            </text>
            <text y="77">APU</text>
          </g>
        </g>

        <g
          className="system instrument chapter-09"
          transform="translate(783 150)"
        >
          <g className="green">
            <path d="M-78-42h36M-60-42V24" />
            <rect x="-71" y="24" width="22" height="22" />
            <path d="M-67 36l7-7 7 7m-7-7v13" />
          </g>
          <g className="blue">
            <path d="M-18-42H18M0-42V24" />
            <circle cy="35" r="11" />
            <path d="M-7 36l7-7 7 7m-7-7v13" />
          </g>
          <g className="yellow">
            <path d="M42-42h36M60-42V24" />
            <rect x="49" y="24" width="22" height="22" />
            <path d="M53 36l7-7 7 7m-7-7v13" />
          </g>
          <path
            d="M-60 74V88H-22M60 74V88H22M-50 83l-8 5 8 5M50 83l8 5-8 5"
            strokeDasharray="3 3"
          />
          <g className="legend">
            <text x="-60" y="-53">
              GREEN
            </text>
            <text y="-53">BLUE</text>
            <text x="60" y="-53">
              YELLOW
            </text>

            <text y="93">PTU</text>
            <text x="-60" y="65">
              ENG 1
            </text>
            <text y="65">ELEC</text>
            <text x="60" y="65">
              ENG 2
            </text>
          </g>
        </g>

        <g
          className="system instrument chapter-16"
          transform="translate(432 145)"
        >
          <path d="M-67-43v95M67-43v95M-67-18H67M-35-18v51" />
          <g fill="var(--paper)">
            {[-67, 67].map((x) => (
              <g key={x} transform={`translate(${x} 0)`}>
                <path d="M-15-65h30v22h-30ZM-11-60l22 4-22 4 22 4" />
                <circle cy="11" r="8" />
                <path d="M0 3v16" />
              </g>
            ))}
            <circle cy="-18" r="8" />
            <circle cx="-35" cy="12" r="8" />
          </g>
          <path d="M0-26v16M-43 12h16M-67 52l-4 8h8ZM67 52l-4 8h8Z" />
          <path className="flow" d="M-67 2V-42M67 2V-42" />
          <g className="legend">
            <text y="-38">X BLEED</text>
            <text y="50" x="-35">
              APU
            </text>
            <text y="80" x="-67">
              ENG 1
            </text>
            <text y="80" x="67">
              ENG 2
            </text>
          </g>
        </g>
      </svg>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 xl:block">
        {chapters.map(({ id, label, numberOfQuestions, to }) => {
          const { icon, side, y } = chapterLayout[id];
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
                size="compact"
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
