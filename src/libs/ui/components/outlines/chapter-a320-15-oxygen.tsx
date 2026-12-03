import type { FC, SVGProps } from "react";

export const A320Oxygen: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path
        d="M90 47C68 27 48 29 39 48S28 89 47 103q13 10 29 8l9-10C64 97 48 74 52 59q4-18 17-17l18 13Z"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <path
        d="M88 51C66 31 52 37 45 52S34 83 48 95l22 10m-31-42 12-6m-13 17 14-7m43-17-11-9"
        strokeWidth="1"
      />
      <path
        d="M85 50q11-8 25-2l10 7-5 13-9 10-1 15-13 12-16-5-8-18 2-14Z"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="m81 63 13-10q10-6 20 2l-6 10-12 10-12-2Zm-5 16 11 3 5 15m7-16 8-7"
        strokeWidth="1.2"
      />
      <circle cx="108" cy="96" r="10" strokeWidth="1.3" />
      <circle cx="108" cy="96" r="6" strokeWidth="1.3" />
      <path
        d="m105 107 3 9-3 10m9-21 3 10-3 12m-7-15 8-2m-7 6 8-2m-9 7 8-1"
        strokeWidth="1.6"
      />
    </svg>
  );
};
