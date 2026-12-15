import type { FC, SVGProps } from "react";

export const PplAirLawAndAtcProcedures: FC<SVGProps<SVGSVGElement>> = (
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
      <path d="M43 26h51l26 26v79a3 3 0 0 1-3 3H43a3 3 0 0 1-3-3V29a3 3 0 0 1 3-3Z" />
      <path
        d="M94 26v22a4 4 0 0 0 4 4h22M51 40h31m-31 7h21M51 114h58m-58 8h42"
        strokeWidth="1.55"
      />
      <path d="M80 68v30m-12 5h24M73 102l4-5h6l4 5M80 60v-4M53 69q4 2 9-1 6-5 14-4m8 0q8-1 14 4 5 3 9 1" />
      <circle cx="80" cy="64" r="3.8" />
      {[61, 99].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 69)`}>
            <path d="M-11 17 0 0l11 17" strokeWidth="1.55" />
            <path d="M-12 17h24q-3 7-12 7t-12-7Z" />
          </g>
        );
      })}
    </svg>
  );
};
