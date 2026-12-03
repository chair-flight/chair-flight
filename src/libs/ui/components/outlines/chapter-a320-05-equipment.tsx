import type { FC, SVGProps } from "react";

export const A320Equipment: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        d="M62 43q-1-4 3-6l18-6q5-1 7 3l4 15-26 8Z"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="M60 55l29-8q5-1 6 5l7 36-9 10-28 3-8-38q-1-5 3-8Z"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.045"
      />
      <path
        d="M65 61l20-6q4 0 5 5l4 22m-29-8 3 15m30-13 12-4q4 0 4 4l-1 5-15 5M52 84l19-5q4-1 5 4l-1 4-21 6Z"
        strokeWidth="1.6"
      />
      <path
        d="M64 96l28-7 17 10q5 4 1 7l-30 9-27-12q-4-4 1-6l8-2m-7 9 2 7 24 11 30-10v-8M65 115v6l14 7 22-7v-5m-38 7-5 3 19 8 30-9-6-3"
        strokeWidth="1.6"
      />
      <path d="m72 62 9-3m-9 7 10-3m-10 7 10-3" strokeWidth="0.8" />
    </svg>
  );
};
