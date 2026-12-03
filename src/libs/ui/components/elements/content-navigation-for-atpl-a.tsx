import { cn } from "../../utils/cn";
import { GraphicAtplFlightScene } from "../outlines/graphic-atpl-flight-scene";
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
import {
  ContentNavigationLine,
  ContentNavigationMap,
} from "./content-navigation-map";
import type { FC } from "react";
import type {
  ContentNavigationChapter,
  ContentNavigationSide,
} from "./content-navigation-map";

const subjects = {
  "010": {
    icon: AtplAirLaw,
    side: "left",
    y: 60,
    line: "M300 60H316V574H338",
  },
  "021": {
    icon: AtplAircraftGeneralKnowledge,
    side: "left",
    y: 160,
  },
  "022": {
    icon: AtplInstruments,
    side: "left",
    y: 260,
    line: "M300 260H312V185H478",
  },
  "031": {
    icon: AtplMassAndBalance,
    side: "left",
    y: 360,
    line: "M300 360H334",
  },
  "032": {
    icon: AtplPerformance,
    side: "left",
    y: 460,
    line: "M300 460H381L533 594V644",
  },
  "033": {
    icon: AtplFlightPlanningAndMonitoring,
    side: "left",
    y: 560,
    line: "M300 560H314V271H362",
  },
  "040": {
    icon: AtplHumanPerformanceAndLimitations,
    side: "left",
    y: 660,
    line: "M300 660H317V417H390",
  },
  "050": {
    icon: AtplMeteorology,
    side: "right",
    y: 70,
    line: "M900 70H823L796 89",
  },
  "061": {
    icon: AtplGeneralNavigation,
    side: "right",
    y: 185,
    line: "M900 185H788L766 216",
  },
  "062": {
    icon: AtplRadioNavigation,
    side: "right",
    y: 300,
    line: "M900 300H879V661H854",
  },
  "070": {
    icon: AtplOperationalProcedures,
    side: "right",
    y: 415,
    line: "M900 415H888V700H700V688",
  },
  "081": {
    icon: AtplPrinciplesOfFlight,
    side: "right",
    y: 530,
    line: "M900 530H843.6",
  },
  "090": {
    icon: AtplCommunications,
    side: "right",
    y: 645,
    line: "M900 645H875V707H316V533H357",
  },
} as const satisfies Record<
  string,
  {
    icon: FC<{ className?: string }>;
    side: ContentNavigationSide;
    y: number;
    line?: string;
  }
>;

export type AtplAContentNavigationSubjectId = keyof typeof subjects;

/** The icon the map uses for an ATPL(A) subject, for pages that show one. */
export const getAtplASubjectIcon = (
  id: string,
): FC<{ className?: string }> | undefined =>
  id in subjects
    ? subjects[id as AtplAContentNavigationSubjectId].icon
    : undefined;

/**
 * ATPL(A) subjects around the flight scene. Expects exactly the 13 ATPL
 * subjects; on hover each subject draws a line to its feature in the scene.
 */
export const ContentNavigationForAtplA: FC<{
  chapters: ContentNavigationChapter<AtplAContentNavigationSubjectId>[];
  className?: string;
}> = ({ chapters, className }) => (
  <ContentNavigationMap
    className={className}
    background={
      <GraphicAtplFlightScene
        x="300"
        y="0"
        width="600"
        height="720"
        className={cn(
          "overflow-visible",
          "text-[color-mix(in_srgb,var(--accent)_66%,var(--paper))]",
        )}
      />
    }
    items={chapters.map((chapter) => {
      const subject: {
        icon: FC<{ className?: string }>;
        side: ContentNavigationSide;
        y: number;
        line?: string;
      } = subjects[chapter.id];
      const { icon, side, y, line } = subject;
      return {
        chapter,
        chapterId: chapter.id,
        icon,
        side,
        y,
        hover: (
          <>
            {line?.split(/(?=M)/).map((segment) => (
              <ContentNavigationLine key={segment} d={segment} />
            ))}
            <GraphicAtplFlightScene
              feature={chapter.id}
              x="300"
              y="0"
              width="600"
              height="720"
              strokeWidth="2.8"
              className={cn(
                "overflow-visible opacity-0 transition-opacity",
                "duration-300 group-hover:opacity-100",
                line && "group-hover:delay-300",
                "group-has-focus-visible:opacity-100 motion-reduce:transition-none",
                "[--scene-fill:color-mix(in_srgb,var(--accent)_20%,var(--paper))]",
              )}
            />
          </>
        ),
      };
    })}
  />
);
