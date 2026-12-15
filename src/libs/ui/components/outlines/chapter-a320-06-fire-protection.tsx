import type { FC, SVGProps } from "react";

export const A320FireProtection: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="11"
      >
        <text x="80" y="45">
          ENG 1
        </text>
      </g>
      <path d="M37 52h-4q-5 0-5 5v52q0 5 5 5h94q5 0 5-5V57q0-5-5-5h-4M55 52h50" />
      <rect x="33" y="59" width="94" height="50" rx="3" strokeWidth="1.5" />
      {[37, 105].map((x) => {
        return (
          <rect
            key={x}
            x={x}
            y="49"
            width="18"
            height="10"
            rx="2"
            strokeWidth="1.85"
          />
        );
      })}
      <rect x="39" y="66" width="82" height="36" rx="4" strokeWidth="2" />
      <path
        d="M44 76v-5h12m60 21v5h-12M74 114v3h12v-3M43 50v8m6-8v8m62-8v8m6-8v8"
        strokeWidth="1.4"
      />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="22"
      >
        <text x="80" y="92">
          FIRE
        </text>
      </g>
    </svg>
  );
};
