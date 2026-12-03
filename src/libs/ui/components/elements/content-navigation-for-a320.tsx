import { cn } from "../../utils/cn";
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
import { GraphicAirplaneAirbus320Top } from "../outlines/graphic-airplane-airbus-320-top";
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
  doors:
    "M17.1 34.4l-2.8-.5-.4 7.3 3.3.2ZM17.1 140.3h-3v5.3h3ZM17.1 149.1h-3v5.2h3ZM16 259l-3.3.7.9 7 3.3-.5Z",
};

type AircraftPart = keyof typeof aircraftParts;

type ChapterLayout = AircraftSystemLayout<AircraftPart> & {
  icon: FC<{ className?: string }>;
};

const chapterLayouts = {
  "01": {
    icon: A320AirConditioningPressurisationAndVentilation,
    side: "left",
    y: 37,
    leader: "M300 37H418",
    target: [-10, 74],
    parts: ["cabin", "packs"],
  },
  "02": {
    icon: A320AutomaticFlight,
    side: "left",
    y: 109,
    leader: "M300 109H531",
    target: [-5, 16],
    parts: ["windows"],
  },
  "03": {
    icon: A320Communications,
    side: "left",
    y: 181,
    leader: "M300 181H511",
    target: [0, 78],
    parts: ["antennas", "finAntenna"],
  },
  "04": {
    icon: A320Electrical,
    side: "left",
    y: 252,
    leader: "M300 252H463",
    target: [-52, 119],
    parts: ["engine", "equipmentBay", "apu"],
  },
  "05": {
    icon: A320Equipment,
    side: "left",
    y: 324,
    leader: "M300 324H345L459 210",
    target: [-9, 44],
    parts: ["cabin", "windows"],
  },
  "06": {
    icon: A320FireProtection,
    side: "left",
    y: 396,
    leader: "M300 396H383",
    target: [-9, 202],
    parts: ["engine", "cargoBays", "apu"],
  },
  "07": {
    icon: A320FlightControls,
    side: "left",
    y: 468,
    leader: "M300 468H412",
    target: [-95, 174],
    parts: ["slats", "flaps", "spoilers", "aileron", "elevator", "rudder"],
  },
  "08": {
    icon: A320Fuel,
    side: "left",
    y: 539,
    leader: "M300 539H365L475 423",
    target: [-55, 148],
    parts: ["centreTank", "innerTank", "outerTank", "ventTank"],
  },
  "09": {
    icon: A320Hydraulics,
    side: "left",
    y: 611,
    leader: "M300 611H380L464 515",
    target: [-40, 160],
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
    icon: A320IceAndRainProtection,
    side: "left",
    y: 683,
    leader: "M300 683H325V465",
    target: [-112, 170],
    parts: ["windows", "inlet", "heatedSlats"],
  },
  "11": {
    icon: A320Indications,
    side: "right",
    y: 37,
    leader: "M900 37H712",
    target: [6, 16],
    parts: ["windows"],
  },
  "12": {
    icon: A320LandingGear,
    side: "right",
    y: 118,
    leader: "M900 118H694",
    target: [4, 39],
    parts: ["noseGear", "mainGear"],
  },
  "13": {
    icon: A320Lights,
    side: "right",
    y: 198,
    leader: "M900 198H874V329",
    target: [149, 190],
    parts: ["lights"],
  },
  "14": {
    icon: A320Navigation,
    side: "right",
    y: 279,
    leader: "M900 279H846L681 118",
    target: [0, 7],
    parts: ["radome", "equipmentBay"],
  },
  "15": {
    icon: A320Oxygen,
    side: "right",
    y: 360,
    leader: "M900 360H746",
    target: [10, 155],
    parts: ["windows", "cabin"],
  },
  "16": {
    icon: A320Pneumatics,
    side: "right",
    y: 441,
    leader: "M900 441H851L774 364",
    target: [52, 117],
    parts: ["engine", "apu"],
  },
  "17": {
    icon: A320Apu,
    side: "right",
    y: 522,
    leader: "M900 522H743",
    target: [3, 322],
    parts: ["apu"],
  },
  "18": {
    icon: A320Doors,
    side: "right",
    y: 602,
    leader: "M900 602H752",
    target: [15, 263],
    parts: ["doors"],
  },
  "19": {
    icon: A320PowerPlant,
    side: "right",
    y: 683,
    leader: "M900 683H880V487L746 353",
    target: [52, 119],
    parts: ["engine"],
  },
} as const satisfies Record<string, ChapterLayout>;

export type A320ContentNavigationChapterId = keyof typeof chapterLayouts;

/**
 * Airbus A320 chapters around the top-view aircraft. Expects exactly the
 * 19 a320 chapters; on hover each chapter highlights its systems.
 */
export const ContentNavigationForA320: FC<{
  chapters: ContentNavigationChapter<A320ContentNavigationChapterId>[];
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
      <GraphicAirplaneAirbus320Top
        x="317.8"
        y="62.5"
        width="564.4"
        height="595"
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
            top={71}
            scale={1.7}
            strokeWidth={0.85}
          />
        ),
      };
    })}
  />
);
