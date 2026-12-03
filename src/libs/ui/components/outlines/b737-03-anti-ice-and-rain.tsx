import type { FC, SVGProps } from "react";

export const B737AntiIceAndRain: FC<SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <g transform="rotate(-12 80 80)">
        <path
          d="M17 33 136 101l9 1-4 9-66-12-29 5-29-4Z"
          strokeWidth="1.7"
          fill="currentColor"
          fillOpacity=".035"
        />
        <path d="m18 35 27 15-1 8-26-16Zm14 9-1 9" strokeWidth="1" />
        <path
          d="m57 56 24 13.7-1.6 7.2L55.5 63Zm26.5 15.1 17.5 10-1.4 6.7-17.8-10Zm20 11.4 15.8 9-1.4 6.1-15.8-9Z"
          fill="currentColor"
          fillOpacity=".45"
          strokeWidth="1.45"
        />
        <path
          d="m122 93 13.5 7.8-1 4.5-13.8-7.3ZM18 90l28 3 28-4 61 16m-101-13-.5 9m25-10 1 11m26-11-.2 9m21-4 .2 8"
          strokeWidth=".95"
        />
        <path
          d="M19 76h20l10-10 7-5m4 0 55 31"
          strokeWidth="1.7"
          strokeDasharray="3 2.8"
        />
        <circle cx="31" cy="76" r="4.3" strokeWidth="1.3" />
        <path d="m28 79 6-6" strokeWidth="1.2" />
        <path
          d="M44 40q6-3 13 0c2 5 1 15-1 21l-4 6h-4l-4-7c-2-5-2-14 0-20Z"
          fill="currentColor"
          fillOpacity=".1"
          strokeWidth="1.5"
        />
        <path d="M44 43q7-3 13 0m-9 22 2 7 3-6" strokeWidth="1" />
        <path d="m136 100 8-9-3 12" strokeWidth="1.35" />
      </g>
    </svg>
  );
};
