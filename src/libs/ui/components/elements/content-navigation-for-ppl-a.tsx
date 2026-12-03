import { cn } from "../../utils/cn";
import { GraphicPplFlightScene } from "../outlines/graphic-ppl-flight-scene";
import { PplAirLawAndAtcProcedures } from "../outlines/subject-ppl-01-air-law-and-atc-procedures";
import { PplHumanPerformance } from "../outlines/subject-ppl-02-human-performance";
import { PplMeteorology } from "../outlines/subject-ppl-03-meteorology";
import { PplCommunications } from "../outlines/subject-ppl-04-communications";
import { PplPrinciplesOfFlight } from "../outlines/subject-ppl-05-principles-of-flight";
import { PplOperationalProcedures } from "../outlines/subject-ppl-06-operational-procedures";
import { PplFlightPerformanceAndPlanning } from "../outlines/subject-ppl-07-flight-performance-and-planning";
import { PplAircraftGeneralKnowledge } from "../outlines/subject-ppl-08-aircraft-general-knowledge";
import { PplNavigation } from "../outlines/subject-ppl-09-navigation";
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
  "01": {
    icon: PplAirLawAndAtcProcedures,
    side: "left",
    y: 80,
    line: "M300 80H316V574H338",
  },
  "02": {
    icon: PplHumanPerformance,
    side: "left",
    y: 220,
    line: "M300 220H306V493H366",
  },
  "03": {
    icon: PplMeteorology,
    side: "left",
    y: 360,
    line: "M300 360H312V92H372",
  },
  "04": {
    icon: PplCommunications,
    side: "left",
    y: 500,
    line: "M300 500H324V533H357",
  },
  "05": {
    icon: PplPrinciplesOfFlight,
    side: "left",
    y: 640,
    line: "M300 640H316V620H790V601",
  },
  "06": {
    icon: PplOperationalProcedures,
    side: "right",
    y: 100,
    line: "M900 100H888V700H700V688",
  },
  "07": {
    icon: PplFlightPerformanceAndPlanning,
    side: "right",
    y: 270,
    line: "M900 270H883L824 218M900 270H894V704H650V677",
  },
  "08": {
    icon: PplAircraftGeneralKnowledge,
    side: "right",
    y: 440,
    line: "M900 440H816L731 385",
  },
  "09": {
    icon: PplNavigation,
    side: "right",
    y: 610,
    line: "M900 610H872V216H786",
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

export type PplAContentNavigationSubjectId = keyof typeof subjects;

/** The icon the map uses for a PPL(A) subject, for pages that show one. */
export const getPplASubjectIcon = (
  id: string,
): FC<{ className?: string }> | undefined =>
  id in subjects
    ? subjects[id as PplAContentNavigationSubjectId].icon
    : undefined;

/**
 * PPL(A) subjects around the flight scene. Expects exactly the 9 PPL
 * subjects; on hover each subject draws a line to its feature in the scene.
 */
export const ContentNavigationForPplA: FC<{
  chapters: ContentNavigationChapter<PplAContentNavigationSubjectId>[];
  className?: string;
}> = ({ chapters, className }) => (
  <ContentNavigationMap
    className={className}
    background={
      <GraphicPplFlightScene
        x="300"
        y="0"
        width="600"
        height="720"
        className={cn(
          "overflow-visible",
          "text-[color-mix(in_srgb,var(--accent)_55%,var(--paper))]",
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
            <GraphicPplFlightScene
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
                "group-has-focus-visible:opacity-100",
                "[--scene-fill:color-mix(in_srgb,var(--accent)_20%,var(--paper))]",
              )}
            />
          </>
        ),
      };
    })}
  />
);
