import type { FC, SVGProps } from "react";

export const A320Oxygen: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M90 47C68 27 48 29 39 48S28 89 47 103q13 10 29 8l8-8M83 51C66 35 54 41 52 59q-2 17 18 32" />
      <path
        d="M82 46Q56 24 43 57T58 102l15 5M41 59l11-5M39 70l13-6"
        strokeWidth="1.55"
      />
      <path d="M85 50q11-8 25-2l10 7-5 13-9 10-.5 8M99 101l-7 4-16-5-8-18 2-14Z" />
      <path
        d="M80 63l14-10q10-6 20 2l-6 10-12 10-12-2ZM74 78l13 4 5 15m6-16 8-7"
        strokeWidth="1.75"
      />
      <circle cx="108" cy="96" r="10" />
      <circle cx="108" cy="96" r="5.6" strokeWidth="1.55" />
      <path
        d="M105 106l3 10-3 10m9-21 3 10-3 12m-7-15 8-2m-7 6 8-2m-9 7 8-1"
        strokeWidth="1.75"
      />
      <path d="M89 67l5 1m-15 20 2 5m15-8 1 4" strokeWidth="1.5" />
    </svg>
  );
};
