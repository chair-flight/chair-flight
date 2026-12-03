import { createLink } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { CardForContentNavigation } from "../base/card-for-content-navigation";
import type { LinkProps } from "@tanstack/react-router";
import type { CSSProperties, FC, ReactNode, SVGProps } from "react";

const CardForContentNavigationLink = createLink(CardForContentNavigation);

export type ContentNavigationChapter<Id extends string = string> = {
  id: Id;
  label: string;
  numberOfQuestions: number;
  to: LinkProps;
};

export type ContentNavigationSide = "left" | "right";

export type ContentNavigationItem = {
  chapter: ContentNavigationChapter;
  chapterId: string;
  icon: FC<{ className?: string }>;
  side: ContentNavigationSide;
  y: number;
  hover: ReactNode;
};

const lineClassName = cn(
  "[stroke-dasharray:1] [stroke-dashoffset:1]",
  "transition-[stroke-dashoffset] duration-300",
  "group-hover:[stroke-dashoffset:0]",
  "group-has-focus-visible:[stroke-dashoffset:0]",
  "motion-reduce:transition-none",
);

/** A connector that draws itself from the card when the chapter is hovered. */
export const ContentNavigationLine: FC<{ d: string }> = ({ d }) => (
  <path d={d} pathLength="1" className={lineClassName} />
);

/**
 * Shared shell of the content-navigation maps: a 1200 × 720 scene with
 * chapter cards on both sides. Below xl it collapses to a plain card list.
 */
export const ContentNavigationMap: FC<{
  background: ReactNode;
  backgroundProps?: SVGProps<SVGSVGElement>;
  items: ContentNavigationItem[];
  size?: "compact";
  className?: string;
}> = ({ background, backgroundProps, items, size, className }) => (
  <div
    className={cn(
      "@container relative mx-auto w-full max-w-lg xl:aspect-5/3",
      "xl:max-w-[min(88rem,max(70rem,calc((100dvh-8rem)*5/3)))]",
      className,
    )}
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 720"
      {...backgroundProps}
      className={cn(
        "absolute inset-0 hidden size-full overflow-visible",
        "text-accent xl:block",
      )}
    >
      {background}
    </svg>
    <ul
      className={cn(
        "m-0 flex list-none flex-col gap-2 p-0",
        "xl:pointer-events-none xl:absolute xl:inset-0 xl:block",
      )}
    >
      {items.map(({ chapter, chapterId, icon, side, y, hover }) => (
        <li key={chapter.id} className="group xl:absolute xl:inset-0">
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
            {hover}
          </svg>
          <CardForContentNavigationLink
            {...chapter.to}
            id={chapterId}
            title={chapter.label}
            label={`${chapter.numberOfQuestions} ${
              chapter.numberOfQuestions === 1 ? "question" : "questions"
            }`}
            icon={icon}
            orientation={side}
            size={size}
            style={{ "--y": `${y / 7.2}%` } as CSSProperties}
            className={cn(
              "xl:pointer-events-auto xl:absolute xl:top-(--y)",
              "xl:w-1/4 xl:-translate-y-1/2",
              side === "left" ? "xl:left-0" : "xl:right-0",
            )}
          />
        </li>
      ))}
    </ul>
  </div>
);

const areaClassName = cn(
  "fill-accent/30 opacity-0 transition-opacity motion-reduce:transition-none",
  "duration-150 group-hover:opacity-100",
  "group-has-focus-visible:opacity-100",
);

export type AircraftSystemLayout<Part extends string> = {
  side: ContentNavigationSide;
  y: number;
  leader: string;
  target: [number, number];
  parts: Part[];
};

/**
 * Hover layer of the top-view aircraft maps: highlights the aircraft parts
 * (drawn as one half, mirrored) and connects the card to its target.
 */
export const ContentNavigationAircraftHover = <Part extends string>({
  layout: { leader, target, parts },
  aircraftParts,
  top,
  scale,
  strokeWidth,
}: {
  layout: AircraftSystemLayout<Part>;
  aircraftParts: Record<Part, string>;
  top: number;
  scale: number;
  strokeWidth: number;
}) => {
  const cx = 600 + target[0] * scale;
  const cy = top + target[1] * scale;
  return (
    <>
      {[scale, -scale].map((scaleX) => (
        <g
          key={scaleX}
          transform={`translate(600 ${top}) scale(${scaleX} ${scale})`}
          strokeWidth={strokeWidth}
        >
          {parts.map((part) => (
            <path
              key={part}
              d={aircraftParts[part]}
              className={areaClassName}
            />
          ))}
        </g>
      ))}
      <ContentNavigationLine d={`${leader}L${cx} ${cy}`} />
      <circle
        cx={cx}
        cy={cy}
        r="3.5"
        strokeWidth="1.7"
        className="fill-paper"
      />
    </>
  );
};
