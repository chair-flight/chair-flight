import type { FC, SVGProps } from "react";

export const B737EnginesApu: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <g strokeWidth="1.6">
        <path
          d="M61 60q7-2 12-6l7-10 48-3-7 6-16 5-6 13"
          fill="currentColor"
          fillOpacity=".06"
        />
        <path d="M112 77l20 2-1 14-20 5" />
        <path d="M132 81q8 1 16 6-8 3-16 4" />
        <path
          d="M22 64c15-5 41-5 62-2l28 6-1 30-22 8c-17 4-49 6-66 3-5-1-8-4-8-9l2-27q0-7 5-9Z"
          fill="currentColor"
          fillOpacity=".045"
        />
      </g>
      <g strokeWidth="1">
        <path d="M24 64q-4 5-5 15l-1 19q0 8 4 11m9-47q-4 11-5 25l-1 16q0 4 2 7" />
        <path d="M67 61q-4 13-4 27l-1 21m8-47q-3 15-3 28l-1 18m10-45 33 7m-2 26-31 9" />
        <path d="m39 107 4 .3m6-.2 4 .2m3-.2 3-.1m54-13 13-3m-51-36 19-4 10-7" />
        <path
          d="M43 76q13-3 24-2l-13 4-11 1Z"
          fill="currentColor"
          fillOpacity=".12"
        />
      </g>
    </svg>
  );
};
