import type { FC, SVGProps } from "react";

export const A320FlightControls: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        d="M41 118q17-13 37-14 18 0 36 11l4 7q-31 16-77 1Z"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.045"
      />
      <path
        d="M49 117q29-16 58 0-27 12-58 0Zm9-3q18-10 39-2m-32-3q11-6 24-2"
        strokeWidth="1"
      />
      <path
        d="M68 106l3-14q-1-13-7-26-4-9-1-17l6-14q2-6 9-6l11 2q6 1 7 6l1 12-7 7-4 15 3 21-4 15q-7 6-17-1Z"
        strokeWidth="1.9"
        fill="currentColor"
        fillOpacity="0.05"
      />
      <path
        d="m69 38 6-4 12 3 2 9-10 6-11-3Zm-3 19q8-2 14 2m-12 5q6-2 10 1m-8 6q5-1 8 1m-4 20 3 12m14-49 6-4 1 6-7 7"
        strokeWidth="1"
      />
      <circle cx="78" cy="41" r="3" strokeWidth="1.3" />
    </svg>
  );
};
