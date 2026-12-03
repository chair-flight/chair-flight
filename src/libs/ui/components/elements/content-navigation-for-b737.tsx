import { cn } from "../../utils/cn";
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
import { GraphicAirplaneBoeing737Top } from "../outlines/graphic-airplane-boeing-737-top";
import {
  ContentNavigationAircraftHover,
  ContentNavigationMap,
} from "./content-navigation-map";
import type { FC } from "react";
import type {
  AircraftSystemLayout,
  ContentNavigationChapter,
} from "./content-navigation-map";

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
  centreTank: "M0 164h17v33H0Z",
  wingTank: "M23 162 150 233l.5 9-91-34-36-8Z",
  packs: "M4 180h11v17H4Z",
  cargoBays: "M0 80h10.3v50H0ZM0 215h10.3v55H0Z",
  antennas: "M0 96l2.6 6v9H0ZM0 258l2.6 6v9H0Z",
  finAntenna: "M0 294q3 11 3.1 34l-.1 8H0Z",
  noseGear: "M1.2 49h3.4v12H1.2Z",
  mainGear: "M14 198h5v15h-5ZM21 198h5v15h-5Z",
};

type AircraftPart = keyof typeof aircraftParts;

type ChapterLayout = AircraftSystemLayout<AircraftPart> & {
  icon: FC<{ className?: string }>;
};

const chapterLayouts = {
  "01": {
    icon: B737AirplaneGeneral,
    side: "left",
    y: 45,
    leader: "M300 45H490",
    target: [-12, 80],
    parts: ["airframe", "wing", "tailplane", "engine"],
  },
  "02": {
    icon: B737AirSystems,
    side: "left",
    y: 135,
    leader: "M300 135H370L445 210",
    target: [-51, 155],
    parts: ["engine", "packs", "apu"],
  },
  "03": {
    icon: B737AntiIceAndRain,
    side: "left",
    y: 225,
    leader: "M300 225H356",
    target: [-104, 202],
    parts: ["windows", "inlet", "heatedSlats"],
  },
  "04": {
    icon: B737AutomaticFlight,
    side: "left",
    y: 315,
    leader: "M300 315H353L476 160",
    target: [-5, 20],
    parts: ["windows"],
  },
  "05": {
    icon: B737Communications,
    side: "left",
    y: 405,
    leader: "M300 405H360L528 238",
    target: [0, 102],
    parts: ["antennas", "finAntenna"],
  },
  "06": {
    icon: B737Electrical,
    side: "left",
    y: 495,
    leader: "M300 495H355L440 410",
    target: [-50, 157],
    parts: ["engine", "equipmentBay", "apu"],
  },
  "07": {
    icon: B737EnginesApu,
    side: "left",
    y: 585,
    leader: "M300 585H447",
    target: [-3, 379],
    parts: ["engine", "apu"],
  },
  "08": {
    icon: B737FireProtection,
    side: "left",
    y: 675,
    leader: "M300 675H448L535 588",
    target: [-6, 237],
    parts: ["engine", "cargoBays", "apu"],
  },
  "09": {
    icon: B737FlightControls,
    side: "right",
    y: 60,
    leader: "M900 60H832L735 157",
    target: [98, 220],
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
    icon: B737FlightInstrumentsAndDisplays,
    side: "right",
    y: 160,
    leader: "M900 160H750",
    target: [5, 20],
    parts: ["windows"],
  },
  "11": {
    icon: B737FlightManagementAndNav,
    side: "right",
    y: 260,
    leader: "M900 260H830L694 123",
    target: [2, 7],
    parts: ["radome", "equipmentBay"],
  },
  "12": {
    icon: B737Fuel,
    side: "right",
    y: 360,
    leader: "M900 360H782",
    target: [76, 202],
    parts: ["centreTank", "wingTank"],
  },
  "13": {
    icon: B737Hydraulics,
    side: "right",
    y: 460,
    leader: "M900 460H817",
    target: [95, 216],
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
    icon: B737LandingGear,
    side: "right",
    y: 560,
    leader: "M900 560H809L712 462",
    target: [23, 205],
    parts: ["noseGear", "mainGear"],
  },
  "15": {
    icon: B737WarningSystems,
    side: "right",
    y: 660,
    leader: "M900 660H887V174H720",
    target: [5, 20],
    parts: ["windows"],
  },
} as const satisfies Record<string, ChapterLayout>;

export type B737ContentNavigationChapterId = keyof typeof chapterLayouts;

/**
 * Boeing 737 chapters around the top-view aircraft. Expects exactly the
 * 15 b737 chapters; on hover each chapter highlights its systems.
 */
export const ContentNavigationForB737: FC<{
  chapters: ContentNavigationChapter<B737ContentNavigationChapterId>[];
  className?: string;
}> = ({ chapters, className }) => (
  <ContentNavigationMap
    className={className}
    size="compact"
    backgroundProps={{
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }}
    background={
      <GraphicAirplaneBoeing737Top
        x="324.6"
        y="55.8"
        width="550.8"
        height="608.4"
        className={cn(
          "text-[color-mix(in_srgb,var(--accent)_76%,var(--paper))]",
          "[--silhouette-fill:color-mix(in_srgb,var(--accent)_4%,var(--paper))]",
        )}
      />
    }
    items={chapters.map((chapter) => {
      const layout: ChapterLayout = chapterLayouts[chapter.id];
      return {
        chapter,
        chapterId: chapter.id,
        icon: layout.icon,
        side: layout.side,
        y: layout.y,
        hover: (
          <ContentNavigationAircraftHover
            layout={layout}
            aircraftParts={aircraftParts}
            top={62.7}
            scale={1.457}
            strokeWidth={1}
          />
        ),
      };
    })}
  />
);
