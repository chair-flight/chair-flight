import type { FC, SVGProps } from "react";

export const AtplAircraftGeneralKnowledge: FC<SVGProps<SVGSVGElement>> = (
  props,
) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="80" cy="80" r="54" strokeWidth="2.6" />
      <circle cx="80" cy="80" r="46" />
      {[...Array(16).keys()].map((i) => {
        return (
          <g key={i} transform={`rotate(${i * 22.5} 80 80)`}>
            <path d="M76 67Q76 48 60 39M80 66Q79 47 70 35" strokeWidth="1.55" />
            <path d="M80 29v2" strokeWidth="1.6" />
          </g>
        );
      })}
      <circle cx="80" cy="80" r="13.5" />
      <path
        d="M80 80c-3-4 4-6 6-1 2 6-6 10-12 6-5-3-6-10-3-15"
        strokeWidth="2"
      />
    </svg>
  );
};
