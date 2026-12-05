import { useId } from "react";
import type { FC } from "react";

export const BackgroundPattern1: FC<{ className?: string }> = ({
  className,
}) => {
  const gridId = useId();

  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      className={className}
    >
      <pattern
        id={gridId}
        x="50%"
        y="50%"
        width="32"
        height="32"
        patternUnits="userSpaceOnUse"
      >
        <path d="M0 16h32M16 0v32" strokeWidth="0.6" />
      </pattern>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${gridId})`}
        stroke="none"
        opacity="0.35"
      />
      <svg aria-hidden="true" x="50%" y="50%" overflow="visible">
        <g
          className="scale-65 sm:scale-80 lg:scale-100"
          opacity="0.55"
          strokeWidth="0.8"
        >
          <path
            d="M-230-2000v1780h260M230 2000V220H0M-2000 90h1580M2000 10H430"
            strokeDasharray="8 7"
          />
          <circle cx="-230" cy="-220" r="5" />
          <circle cx="230" cy="220" r="5" />
          <path d="M-25-320h50m-25-25v50M-25 320h50m-25-25v50" />
          <path d="M-190-280Q0-385 195-280M-180 275Q0 385 180 275" />
        </g>
      </svg>
    </svg>
  );
};
