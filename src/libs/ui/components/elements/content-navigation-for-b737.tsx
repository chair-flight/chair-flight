import { createLink } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "../../utils/cn";
import { CardForContentNavigation } from "../base/card-for-content-navigation";
import { B737AirplaneGeneral } from "../outlines/b737-01-airplane-general";
import { B737AirSystems } from "../outlines/b737-02-air-systems";
import { B737AntiIceAndRain } from "../outlines/b737-03-anti-ice-and-rain";
import { B737AutomaticFlight } from "../outlines/b737-04-automatic-flight";
import { B737Communications } from "../outlines/b737-05-communications";
import { B737Electrical } from "../outlines/b737-06-electrical";
import { B737EnginesApu } from "../outlines/b737-07-engines-apu";
import { B737FireProtection } from "../outlines/b737-08-fire-protection";
import { B737FlightControls } from "../outlines/b737-09-flight-controls";
import { B737FlightInstrumentsAndDisplays } from "../outlines/b737-10-flight-instruments-and-displays";
import { B737FlightManagementAndNav } from "../outlines/b737-11-flight-management-and-nav";
import { B737Fuel } from "../outlines/b737-12-fuel";
import { B737Hydraulics } from "../outlines/b737-13-hydraulics";
import { B737LandingGear } from "../outlines/b737-14-landing-gear";
import { B737WarningSystems } from "../outlines/b737-15-warning-systems";
import type { LinkProps } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

export type B737ContentNavigationChapterId = keyof typeof chapterLayout;

const CardForContentNavigationLink = createLink(CardForContentNavigation);

const chapterLayout = {
  "01": { icon: B737AirplaneGeneral, side: "left", y: 45 },
  "02": { icon: B737AirSystems, side: "left", y: 135 },
  "03": { icon: B737AntiIceAndRain, side: "left", y: 225 },
  "04": { icon: B737AutomaticFlight, side: "left", y: 315 },
  "05": { icon: B737Communications, side: "left", y: 405 },
  "06": { icon: B737Electrical, side: "left", y: 495 },
  "07": { icon: B737EnginesApu, side: "left", y: 585 },
  "08": { icon: B737FireProtection, side: "left", y: 675 },
  "09": { icon: B737FlightControls, side: "right", y: 60 },
  "10": { icon: B737FlightInstrumentsAndDisplays, side: "right", y: 160 },
  "11": { icon: B737FlightManagementAndNav, side: "right", y: 260 },
  "12": { icon: B737Fuel, side: "right", y: 360 },
  "13": { icon: B737Hydraulics, side: "right", y: 460 },
  "14": { icon: B737LandingGear, side: "right", y: 560 },
  "15": { icon: B737WarningSystems, side: "right", y: 660 },
} as const;

export const ContentNavigationForB737: FC<{
  chapters: {
    id: B737ContentNavigationChapterId;
    label: string;
    numberOfQuestions: number;
    to: LinkProps;
  }[];
  className?: string;
}> = ({ chapters, className }) => {
  const [hovered, setHovered] = useState<B737ContentNavigationChapterId>();
  const [focused, setFocused] = useState<B737ContentNavigationChapterId>();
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
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "b737-map",
          "pointer-events-none absolute inset-y-0 left-1/4 hidden",
          "h-full w-1/2 overflow-visible text-accent xl:block",
          active && `active is-${active}`,
        )}
      >
        <style>{`
          .b737-map {
            --lit: color-mix(in srgb, currentColor 68%, var(--ink, #132235));
          }
          .b737-map .system { display: none }
          .b737-map.is-01 .chapter-01,
          .b737-map.is-02 .chapter-02,
          .b737-map.is-03 .chapter-03,
          .b737-map.is-04 .chapter-04,
          .b737-map.is-05 .chapter-05,
          .b737-map.is-06 .chapter-06,
          .b737-map.is-07 .chapter-07,
          .b737-map.is-08 .chapter-08,
          .b737-map.is-09 .chapter-09,
          .b737-map.is-10 .chapter-10,
          .b737-map.is-11 .chapter-11,
          .b737-map.is-12 .chapter-12,
          .b737-map.is-13 .chapter-13,
          .b737-map.is-14 .chapter-14,
          .b737-map.is-15 .chapter-15 { display: inline }
          .b737-map .airframe { transition: opacity .16s }
          .b737-map.active .airframe { opacity: .48 }
          .b737-map .system { color: var(--lit); stroke: currentColor }
          .b737-map .highlight { stroke-width: 1.5 }
          .b737-map .flow { stroke-width: 1.35; stroke-dasharray: 4 4 }
          .b737-map .wave { stroke-width: 1.2 }
          .b737-map .pin { fill: var(--paper, white); stroke-width: 2 }
          .b737-map .instrument { stroke-width: 1.75 }
          .b737-map .glass { fill: var(--paper, white); stroke-width: 2 }
          .b737-map .command { stroke-width: 3 }
          .b737-map .dial { transform: rotate(-18deg) }
          .b737-map .intake { stroke-width: 1.1; stroke-dasharray: 6 6 }
          .b737-map .exhaust { stroke-width: 1.3; stroke-dasharray: 10 5 }
          .b737-map .legend { fill: currentColor; stroke: none; font: 600 13px ui-monospace, monospace; text-anchor: middle }

          .b737-map.is-13 .hyd-a { color: light-dark(#b53d4a, #fa8792); stroke: currentColor }
          .b737-map.is-13 .hyd-b { color: light-dark(#067959, #52d4a0); stroke: currentColor }
          .b737-map.is-13 .standby { color: light-dark(#7042ba, #c1a1ff); stroke: currentColor }

          @media (prefers-reduced-motion: no-preference) {
            .b737-map.active .airframe { transition-delay: .4s }
            .b737-map .leader { stroke-dasharray: 1 1; animation: b737-trace .4s cubic-bezier(.36,0,.4,1) both }
            .b737-map .pin { animation: b737-lock .32s .4s both }
            .b737-map .system:not(.connector) { animation: b737-reveal .24s .42s both }
            .b737-map.is-04 .command { animation: b737-capture 1.2s .55s cubic-bezier(.16,.88,.38,1.25) both }
            .b737-map.is-10 .dial { animation: b737-bank 1.15s .55s ease-in-out both }
            .b737-map .flow { animation: b737-flow .42s .42s linear infinite }
            .b737-map .intake { animation: b737-intake .52s .42s linear infinite }
            .b737-map .exhaust { animation: b737-exhaust .22s .42s linear infinite }
            .b737-map .wave { animation: b737-beacon 1.6s .42s ease-in-out infinite }
          }
          @media (prefers-reduced-motion: reduce) {
            .b737-map .airframe { transition: none }
          }

          @keyframes b737-trace { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
          @keyframes b737-lock { from { opacity: 0; transform: scale(2.2) } to { opacity: 1; transform: scale(1) } }
          @keyframes b737-reveal { from { opacity: 0 } to { opacity: 1 } }
          @keyframes b737-flow { to { stroke-dashoffset: -8 } }
          @keyframes b737-intake { to { stroke-dashoffset: -12 } }
          @keyframes b737-exhaust { to { stroke-dashoffset: -15 } }
          @keyframes b737-beacon { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
          @keyframes b737-capture { from { transform: translate(-12px,10px) } to { transform: translate(0,0) } }
          @keyframes b737-bank { from { transform: rotate(0) } to { transform: rotate(-18deg) } }
        `}</style>

        <g transform="translate(600 62.7) scale(1.457)">
          <g className="airframe">
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <g fill="var(--paper, white)">
                  <path d="M40 141q0-2.8 3.2-3.5 7.8-1.6 15.6.1 3 .7 3.1 3.5l.5 15.4c-.2 8-2.1 15-5.8 20.1l-4.3 5.2h-4.4l-4.2-6.2c-2.8-5.5-4.2-12.6-4.1-20.2Z" />
                  <path d="M16.8 150.4 169 234.8q4 2.2 6.7 5.1l7.8 20.7 1.1 6.6-8.5-9.5q-1.6-1.8-4.5-2.7L62 219.4q-3.4-1.1-6.7-1.1H16Z" />
                  <path d="M9 351.5 72.3 397q1.6 1.2 1.8 3.3l.2 5.1-66-17.5Z" />
                </g>
                <g strokeWidth=".56">
                  <path
                    d="M22 179 56 191 152 240M56 181l4 24m29-7 4 11m29 7 3 7"
                    opacity=".55"
                  />
                  <path d="M42 152h4m-4 2h4m-4 2h4M55 152h4m-4 2h4m-4 2h4" />
                  <path d="M40.1 141.8q10-2.3 21.6.2m-21.9 6q10.6-1.8 22 .4m-21.8 10q5.5-.8 10.1-.6" />
                  <path d="M18.5 158.3 40 170.4M29 157v7.5M62 181.8 169 240.7M89 190v6.5m27 8.7v6.2m27 8.8v6" />
                  <path d="M169 235q4.1 6.4 4.6 12.9l2.5 9.8m-3.5-18.2 7.9 18.4" />
                  <path d="M19.2 199.6 58 206.8l64.2 24.9 1.1 6.9-65.4-21.7H20m38-10.1-.1 10.1m3.3-8.9-.5 9.8m62.5 15.5 35 13.3 1.7 4.3-35.8-11.9Z" />
                  <path d="M22 191.5 56 199l1 6-35-6.5ZM60.5 200l10 4 1.7 6.6-10.3-3.9ZM73 205l10 4 1.7 6.4-10.2-3.9ZM85.5 210l10 4 1.7 6.2-10.2-3.8ZM98 215l10 4 1.6 5.9-10-3.6ZM110.5 220l9 3.6 1.6 5.5-9-3.3Z" />
                  <path d="M41.4 213.2q.6-2.7 1.3.1l1.2 7.7q-.3 2.8-1.3 3.3-1.1-1.5-1.4-4.2Zm24.2 5.7q.5-2.1 1.2.3l1.5 7.5q-.2 2.4-1.1 3.2-1.1-1.2-1.7-4.4Zm26.9 8.3q.7-2 1.2.2l1.4 7.1q0 2.5-1 3.2-1.1-1.2-1.6-4Z" />
                  <path d="m11 379 61.2 22.7m-46.3-14.8 1.1 6.1m37.4 4.8 1.1 5.3" />
                </g>
                <path
                  fill="var(--paper, white)"
                  strokeWidth="0.56"
                  d="M48.5 151.1q1.5-4.5 3.2-.3l2 12.1 2.9 11.2q-3.1 1.2-5.4-3.5l-2.8-8.7q-1.2-5.6.1-10.8Z"
                />
              </g>
            ))}
            <path
              fill="var(--paper, white)"
              d="M0 .6c-3.8 0-7.3 5.8-10.3 13.4-5.9 14.8-8.9 37.6-9 58.6l-.1 64.8c0 10.7-2.7 17.8-3 27.1l-.5 42.8q0 12.1 3.7 28.1l.1 58.8c.1 21.7 2.9 44.3 7 63.6 3.1 16.8 7.8 31.7 11 39.9q1.1 2.2 2.2 0c3.2-8.2 7.9-23.1 11-39.9 4.1-19.3 6.9-41.9 7-63.6l.1-58.8q3.7-16 3.7-28.1l-.5-42.8c-.3-9.3-3-16.4-3-27.1l-.1-64.8C19.2 51.6 16.2 28.8 10.3 14 7.3 6.4 3.8.6 0 .6Z"
            />
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`} strokeWidth=".56">
                <path d="M.6 16.3 6 18.8l2.2 5.6-7.6-3.1ZM7.2 19.6l3.9 3.7 1.8 5-3.5-2.7ZM12.2 24.9l1.9 3.4 1.1 4.3-2.1-2.9Z" />
                <path d="M18.6 138.9q-.6 11.9-.1 22.8l.1 48.8q.1 16.2.5 23.7M20.5 163.2l-.2 43.6" />
                <path d="m16.1 42.2-2.1.3.9 7.3 2.1-.2m1.9 118.1-2-.1v4.6h2m0 3.6h-2v4.6h2m-3 145.4-2.1-.3-1 7.4 2 .3" />
                <path d="M3.3 28.9q7 2.2 10.6 6.4m-1 296.9q-1.5 13.4-4.4 24.3m-7.9 36.1.8 2.8" />
                <path
                  d="M18 57v84m0 47v119"
                  strokeDasharray="1.6 3.9"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 40Q9 40 17 46M0 324H14L16 327M0 366H9"
                  opacity=".6"
                />
                <path d="M0 96l1 5-1 7M0 258l1 5-1 7" fill="currentColor" />
                <path d="M19 157.4q1.8-6.6 3.6-6.6m-2.9 67.9q1.7-3 2.4-7.2" />
              </g>
            ))}
            <path
              strokeWidth=".66"
              d="M0 293.4c-2.6 7.9-3.4 20.5-3.1 34.6l1.6 49.7L0 404.9l1.5-27.2 1.6-49.7c.3-14.1-.5-26.7-3.1-34.6Z"
            />
            <path
              strokeWidth=".36"
              d="m0 299.8-.5 35.4.5 52.3m-2-26.1 1.6 5.3m2.4-5.3-1.6 5.3M-5.9 9.7q5.9-1.6 11.8 0"
            />
          </g>

          <g key={active}>
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <g className="system highlight chapter-01">
                  <path d="M0 .6c-3.8 0-7.3 5.8-10.3 13.4-5.9 14.8-8.9 37.6-9 58.6l-.1 64.8c0 10.7-2.7 17.8-3 27.1l-.5 42.8q0 12.1 3.7 28.1l.1 58.8c.1 21.7 2.9 44.3 7 63.6 3.1 16.8 7.8 31.7 11 39.9l.8 1" />
                  <path d="M22 153.3 169 234.8q4 2.2 6.7 5.1l7.8 20.7 1.1 6.6-8.5-9.5q-1.6-1.8-4.5-2.7L62 219.4q-3.4-1.1-6.7-1.1H22ZM9 351.5 72.3 397q1.6 1.2 1.8 3.3l.2 5.1-66-17.5Z" />
                  <path d="M17 42h-5v8h5ZM18 167h-5v6h5Zm0 10h-5v6h5ZM17 322h-5v8h5Z" />
                </g>

                <path
                  className="system highlight chapter-01 chapter-02 chapter-06 chapter-07 chapter-08"
                  d="M40 141q0-2.8 3.2-3.5 7.8-1.6 15.6.1 3 .7 3.1 3.5l.5 15.4c-.2 8-2.1 15-5.8 20.1l-4.3 5.2h-4.4l-4.2-6.2c-2.8-5.5-4.2-12.6-4.1-20.2Z"
                />
                <g className="system chapter-02">
                  <path d="M0 181H39L51 173V156M15 181v-11M8 156h13v14H8ZM10 159l9 3-9 4 9 2" />
                  <path
                    className="flow"
                    d="M51 156v17l-12 8H15V170M14 156V145H0"
                  />
                  <circle cx="33" cy="181" r="3.5" fill="var(--paper)" />
                  <path d="M29.5 181h7" />
                  {[75, 110, 145, 207, 242, 277, 312].map((y) => (
                    <path key={y} d={`M0 ${y}q11-5 12 4m-3-3 3 3 2-4`} />
                  ))}
                </g>

                <path
                  className="system highlight chapter-03 chapter-04"
                  d="M.6 16.3 6 18.8l2.2 5.6-7.6-3.1ZM7.2 19.6l3.9 3.7 1.8 5-3.5-2.7ZM12.2 24.9l1.9 3.4 1.1 4.3-2.1-2.9Z"
                />
                <path
                  className="system highlight chapter-03 chapter-09"
                  d="M62 175.5 88 190v6.2l-26-14.4ZM90 191l25 13.9v6l-25-13.6ZM117 206l25 13.9v5.7L117 212Z"
                />
                <g className="system chapter-03">
                  <path
                    d="M40 141q0-2.8 3.2-3.5 7.8-1.6 15.6.1 3 .7 3.1 3.5l.2 6.7q-11-2.4-22-.4Z"
                    strokeWidth="1.6"
                  />
                  <path className="flow" d="M51 162V145M51 162v10l89 50" />
                  <path d="M15 28l5-3m-4 9 5-2m-5 6 5-1" strokeWidth="1.5" />
                </g>

                <g className="system chapter-05">
                  <path d="M0 96q2 2 1.8 7L0 111ZM0 258q2 2 1.8 7L0 273ZM0 294q3 11 3.1 34l-.1 8H0Z" />
                  {[0, 1, 2].map((i) => (
                    <path
                      key={i}
                      className="wave"
                      style={{ animationDelay: `${0.42 + i * 0.2}s` }}
                      d={`M${7 + i * 7} ${96 - i * 5}q${6 + i * 4} ${7 + i * 5} 0 ${14 + i * 10}M${7 + i * 7} ${258 - i * 5}q${6 + i * 4} ${7 + i * 5} 0 ${14 + i * 10}`}
                    />
                  ))}
                </g>

                <g className="system chapter-06">
                  <circle cx="51" cy="157" r="5.6" fill="var(--paper)" />
                  <path d="M47 157q2-5 4 0t4 0M3 63h11v7H3ZM8.5 63V54H3v-6h11v6H8.5" />
                  <path className="flow" d="M51 163V177L8.5 192V70" />
                </g>

                <g className="system chapter-07">
                  <path
                    className="intake"
                    d="M27 86C27 113 42 117 42 140M39 81C39 112 46.5 117 46.5 138M51 76V138M63 81C63 112 55.5 117 55.5 138M75 86C75 113 60 117 60 140"
                  />
                  <path d="M41 142Q51 139 61 142M43 143v16q0 10 5 15M59 143v16q0 10-5 15M51 141l4 10v12l-4 16-4-16v-12Z" />
                  <path
                    className="exhaust"
                    d="M45 174C45 192 46.5 210 46.5 232M51 182V246M57 174C57 192 55.5 210 55.5 232"
                  />
                </g>

                <g className="system chapter-08">
                  <path
                    d="M44 145q7-2 14 0l.6 13q0 10-6 18h-3q-6-8-6-18Z"
                    strokeDasharray="2 2"
                  />
                  <path d="M0 73H13V144H0M0 231H13V302H0M0 198H17V222H0" />
                  {[86, 112, 135, 244, 268, 292].map((y) => (
                    <circle
                      key={y}
                      className="wave"
                      cx="6"
                      cy={y}
                      r="2.2"
                      fill="currentColor"
                    />
                  ))}
                  <path d="M0 202H13V218H0" strokeDasharray="2 2" />
                </g>

                <g className="system highlight chapter-09">
                  <path d="M18 151 28 156.5v7L18 158ZM30 157.6l10 5.6v7l-10-5.6ZM144 221l25 13.8v5.9l-25-13.9Z" />
                  <path d="M20 200 58 206.8V216.9H20ZM59 207.4l63.2 24.3 1.1 6.9-64.3-21.3ZM123.2 233.3l35 13.3 1.7 4.3-35.8-11.9Z" />
                  <path d="M11 379l61.2 22.7 2.1 3.7-63.3-16.8ZM0 350h2.6l-1 28L0 404Z" />
                </g>
                <g className="system highlight chapter-09 chapter-13">
                  <path
                    className="hyd-a"
                    d="M22 191.5 56 199l1 6-35-6.5ZM73 205l10 4 1.7 6.4-10.2-3.9ZM98 215l10 4 1.6 5.9-10-3.6ZM110.5 220l9 3.6 1.6 5.5-9-3.3Z"
                  />
                  <path
                    className="hyd-b"
                    d="M60.5 200l10 4 1.7 6.6-10.3-3.9ZM85.5 210l10 4 1.7 6.2-10.2-3.8Z"
                  />
                </g>

                <g className="system chapter-11">
                  <path d="M0 .6c3.8 0 7.3 5.8 10.3 13.4H0M0 52h10v18H0" />
                  {[12, 21, 30].map((r) => (
                    <path
                      key={r}
                      className="wave"
                      d={`M0 ${7 - r}a${r} ${r} 0 0 1 ${r * 0.866} ${r * 0.5}`}
                    />
                  ))}
                </g>

                <g className="system chapter-12">
                  <path
                    d="M0 157H19L56 178V200L20 192H0M56 178 148 229v9L56 200Z"
                    strokeWidth="1.35"
                  />
                  <path d="M0 181H26L51 191V156M12 181v-9M51 191l27 10m-14-5v6m14-1v-5" />
                  <path className="flow" d="M12 172v9H26L51 191V156" />
                  <path d="M48 161l3-5 3 5" />
                  <g fill="var(--paper)">
                    <circle cx="12" cy="172" r="3" />
                    <circle cx="64" cy="202" r="3" />
                    <circle cx="78" cy="196" r="3" />
                  </g>
                  <path d="M12 170v4m50 28h4m10-6h4" />
                </g>
                <g className="system chapter-14">
                  <path
                    d="M0 55h6M0 211H32M25 211v-11M0 55v11"
                    strokeWidth="1.7"
                  />
                  <g fill="var(--paper)" strokeWidth="1.5">
                    <rect x="1.5" y="49" width="5" height="12" rx="2" />
                    <rect x="17" y="202" width="6" height="18" rx="2.7" />
                    <rect x="27" y="202" width="6" height="18" rx="2.7" />
                  </g>
                  <path
                    d="M20 205v12m10-12v12M8 202a9 9 0 1 0 0 18 9 9 0 1 0 0-18M5 210a20 20 0 0 1 20-20"
                    strokeDasharray="2 2"
                  />
                </g>
              </g>
            ))}

            <g className="system chapter-02">
              <path d="M-7 181V367" strokeDasharray="2 3" />
              <path
                className="flow"
                d="M-14 156V32H0M0 142V52M0 148V320Q0 337 13 337H36"
              />
              <path d="M-6 142H6v6H-6ZM31 334l5 3-5 3" />
              <circle cy="181" r="3.5" fill="var(--paper)" />
              <path d="M0 177.5v7" />
            </g>
            <path
              className="system highlight chapter-02 chapter-06 chapter-07 chapter-08"
              d="M-10 364H10Q6 384 1 399H-1Q-6 384-10 364Z"
            />
            <g className="system chapter-07">
              <path
                className="intake"
                d="M34 334Q29 351 14 351H0V364M36 343Q30 356 14 356H5V364"
              />
              <path d="M-7 370H7m-12 6H5m-8 6h6" />
              <path className="exhaust" d="M-2 399v28M2 399v28" />
            </g>
            <g className="system chapter-12">
              <path d="M-7 181V372" strokeDasharray="2 3" />
              <circle cy="181" r="3.5" fill="var(--paper)" />
              <path d="M0 177.5v7" />
            </g>
            <g className="system chapter-13">
              <path
                className="hyd-a flow"
                d="M-51 157V178L-12 191V55M-12 191V211H-27M-12 211V332L-3 383M-12 211L-84 215"
              />
              <path
                className="hyd-b flow"
                d="M51 157V178L12 191V211H27M12 211V332L3 383M12 191L84 208"
              />
              <path
                className="standby"
                d="M0 202V382"
                strokeWidth="1.45"
                strokeDasharray="2 3"
              />
              <g strokeWidth="1.6" fill="var(--paper)">
                <circle className="hyd-a" cx="-51" cy="157" r="4.5" />
                <circle className="hyd-b" cx="51" cy="157" r="4.5" />
                <circle className="standby" cy="202" r="4.5" />
              </g>
            </g>
          </g>
        </g>

        {[
          ["01", "M300 45H449", "574 170"],
          ["02", "M300 135H371L460 224", "525.69 290"],
          ["03", "M300 225H351L403 277", "451.4 355.5"],
          ["04", "M300 315H346L501 160H526", "592.715 91.84"],
          ["05", "M300 405H308Q316 405 316 397V297L402 211", "600 211"],
          ["06", "M300 495H308Q316 495 316 487V368L391 292", "510 292"],
          ["07", "M300 585H308Q316 585 316 577V356L381 291", "510 291"],
          ["08", "M300 675H434L530 579V501", "591.26 453.2"],
          ["09", "M900 60H835L743 152", "743 353"],
          ["10", "M900 160H757", "607.285 91.84"],
          ["11", "M900 260H830L693 123H653", "602.914 72.899"],
          ["12", "M900 360H825", "767.56 385"],
          ["13", "M900 460H893Q885 460 885 452V362L814 291", "690 291"],
          ["14", "M900 560H795L692 457", "643.7 370.1"],
          ["15", "M900 660H893Q885 660 885 652V212L765 92", "607.29 92"],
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
          className="system instrument chapter-04"
          transform="translate(433 228)"
        >
          <rect
            className="glass"
            x="-49"
            y="-49"
            width="98"
            height="98"
            rx="12"
          />
          <path
            d="M-48 0H48V37Q48 48 37 48H-37Q-48 48-48 37Z"
            fill="currentColor"
            fillOpacity=".12"
            stroke="none"
          />
          <path
            d="M-48 0H48M-8-7H8M-5-13H5M-12-19H12M-8 7H8M-5 13H5M-12 19H12M-6 26H6"
            strokeWidth="1.25"
          />
          {[-60, -45, -30, -20, -10, 10, 20, 30, 45, 60].map((angle) => (
            <path
              key={angle}
              transform={`rotate(${angle})`}
              d={angle % 30 ? "M0-43v4" : "M0-43v8"}
            />
          ))}
          <path d="M-4-43h8l-4 5ZM-4-32h8l-4-5Z" />
          <path className="command" d="M-24 0H24M0-24V24" />
          <path d="M-35 0h18v6M35 0H17v6M-2 0h4" strokeWidth="4" />
        </g>

        <g
          className="system instrument chapter-10"
          transform="translate(803 160)"
        >
          <rect
            className="glass"
            x="-77"
            y="-76"
            width="154"
            height="152"
            rx="8"
          />
          <path d="M-68-51H68M-21-71v17m42-17v17" strokeWidth="1" />
          <g className="legend" style={{ fontSize: 10 }}>
            <text x="-46" y="-59">
              FMC SPD
            </text>
            <text y="-59">LNAV</text>
            <text x="46" y="-59">
              VNAV PTH
            </text>
          </g>
          <rect
            x="-40"
            y="-41"
            width="80"
            height="82"
            rx="10"
            strokeWidth="1.2"
          />
          <g className="dial">
            <path
              d="M-36 0H36M-7-8H7M-12-15H12M-5-22H5M-7 8H7M-12 15H12M-5 22H5"
              strokeWidth="1.35"
            />
            <path d="M-4-29L0-35 4-29ZM-5-26H5" />
          </g>
          <path
            d="M-4-40h8l-4 5ZM-20-35l3 5M20-35l-3 5M-31-28l4 4M31-28l-4 4"
            strokeWidth="1.2"
          />
          <path d="M-34 0h17v6M34 0H17v6M-1.6 0h3.2" strokeWidth="3.5" />
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`} strokeWidth="1.25">
              <path d="M47-42h18V42H47ZM47-33h7m-7 8h4m-4 8h7M47 33h7m-7-8h4m-4-8h7" />
              <path d="M45 0l6-6h17V6H51Z" fill="var(--paper)" />
            </g>
          ))}
          <path d="M-40 66q40-23 80 0M-4 49h8l-4 6ZM0 56v8M-13 56v5M13 56v5M-27 60v6M27 60v6" />
        </g>
        <g
          className="system instrument chapter-15"
          transform="translate(760 92)"
        >
          <rect
            className="glass"
            x="-116"
            y="-33"
            width="232"
            height="66"
            rx="6"
          />
          <path
            d="M-59-33v66M8-33v66M62-33v66M8-11h108M8 11h108"
            strokeWidth="1"
          />
          <g className="legend">
            <text x="-88" y="-4">
              FIRE
            </text>
            <text x="-88" y="12">
              WARN
            </text>
            <g className="wave">
              <text x="-25" y="-4">
                MASTER
              </text>
              <text x="-25" y="12">
                CAUTION
              </text>
            </g>
          </g>
          <g
            fill="currentColor"
            stroke="none"
            textAnchor="middle"
            fontSize="9"
            fontFamily="ui-monospace, monospace"
          >
            <text x="35" y="-19">
              FLT CONT
            </text>
            <text x="89" y="-19">
              ELEC
            </text>
            <text x="35" y="3">
              IRS
            </text>
            <text x="89" y="3">
              APU
            </text>
            <text x="35" y="25">
              FUEL
            </text>
            <text x="89" y="25">
              OVHT/DET
            </text>
          </g>
        </g>

        <g className="system chapter-01" strokeWidth="1.5">
          <path d="M331 462v34m538-34v34M331 486H562M638 486H869M340 482l-9 4 9 4m520-8 9 4-9 4" />
          <path d="M615 63H783M615 653H783M773 63V305M773 502V653M769 72l4-9 4 9m-8 572 4 9 4-9" />
          <g className="legend">
            <text x="455" y="507">
              35.79 m
            </text>
            <text transform="translate(763 571) rotate(-90)">39.47 m</text>
          </g>
        </g>

        <g
          className="system instrument chapter-06"
          transform="translate(780 126)"
        >
          <path d="M-65 33V0M65 33V0M0 33V24M-65 12h16m18 0H31m18 0h16M-49 12l14 10M49 12 35 22M0 12l8 8M-39 0V-28H-27" />
          <path d="M-94 0h58M36 0h58M-27-28h54" strokeWidth="3" />
          {[-65, 0, 65].map((x) => (
            <g key={x} transform={`translate(${x} 45)`}>
              <circle r="12" />
              <path d="M-7 0q3-8 7 0t7 0" />
            </g>
          ))}
          <g className="legend">
            <text x="-69" y="-10">
              XFER 1
            </text>
            <text x="65" y="-10">
              XFER 2
            </text>
            <text y="-38">AC STBY</text>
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
          className="system instrument chapter-11"
          transform="translate(458 151)"
        >
          <path
            d="M-92-29A106 106 0 0 1 92-29M-62-8A70 70 0 0 1 62-8M-31 16A35 35 0 0 1 31 16"
            strokeDasharray="3 5"
          />
          <path d="M-9 40 0 25 9 40 0 37ZM0 25V-9L-43-48V-82" />
          <path className="flow" d="M0 25V-9L-43-48V-82" />
          <path
            d="M0-15l6 6-6 6-6-6ZM-43-54l6 6-6 6-6-6Z"
            fill="var(--paper)"
          />
          <g className="legend">
            <text x="24" y="-12">
              WPT1
            </text>
            <text x="-16" y="-52">
              WPT2
            </text>
          </g>
        </g>

        <g
          className="system instrument chapter-13"
          transform="translate(784 134)"
        >
          {[-64, 64].map((x) => (
            <g
              key={x}
              transform={`translate(${x} 0)`}
              className={x < 0 ? "hyd-a" : "hyd-b"}
            >
              <path d="M-23-32H23M-14-32V-8M14-32V-8" />
              {[-14, 14].map((cx) => (
                <g key={cx} transform={`translate(${cx} 2)`}>
                  <circle r="10" />
                  <path d="M-5 1l5-6 5 6m-5-6v10" />
                </g>
              ))}
            </g>
          ))}
          <g className="standby">
            <path d="M-20-32H20M0-32V-8" />
            <circle cy="2" r="10" />
            <path d="M-5 3l5-6 5 6m-5-6V7" />
          </g>
          <g className="legend">
            <text x="-64" y="-44">
              SYS A
            </text>
            <text y="-44">STBY</text>
            <text x="64" y="-44">
              SYS B
            </text>
            <text x="-64" y="35">
              ENG 1
            </text>
            <text y="35">ELEC</text>
            <text x="64" y="35">
              ENG 2
            </text>
            <text x="-64" y="53">
              ELEC 2
            </text>
            <text x="64" y="53">
              ELEC 1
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
