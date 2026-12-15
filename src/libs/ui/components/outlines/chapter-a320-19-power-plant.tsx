import type { FC, SVGProps } from "react";

export const A320PowerPlant: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M63 57l13-19 54-3-9 6-22 8-8 12" />
      <path
        d="M114 74l12 2 2 17-16 4m15-17q11 1 20 6-10 5-19 6"
        strokeWidth="1.9"
      />
      <path d="M24 59c23-4 51-3 71 3l17 7q5 14-1 30l-21 7c-23 5-51 5-68 1q-5-2-6-9-2-16 1-30 1-7 7-9Z" />
      <path
        d="M25 59q-7 24-3 48M34 58q-6 24-3 50m30-51q-5 26-2 52m8-51q-5 27-2 50M74 63l18 3 13 6m-31 31 30-8m-63 7h5m5 0h3M70 52l28-7M83 58l7-10"
        strokeWidth="1.55"
      />
      <path d="M41 73l17-4-9 6-8 1Z" strokeWidth="1.65" />
      <path d="M75 82h19m-20 5h14m-15 5h8" strokeWidth="1.35" />
    </svg>
  );
};
