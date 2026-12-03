import type { FC, SVGProps } from "react";

export const A320PowerPlant: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        d="M53 62l11-6 12-18 54-3-9 6-22 8-9 15"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.04"
      />
      <path
        d="M108 74l18 2 2 17-18 5m18-18q11 1 19 6-10 5-19 6"
        strokeWidth="1.6"
      />
      <path
        d="M24 59c23-4 51-3 71 3l17 7q5 14-1 30l-21 7c-23 5-51 5-68 1q-5-2-6-9-2-16 1-30 1-7 7-9Z"
        strokeWidth="1.9"
        fill="currentColor"
        fillOpacity="0.05"
      />
      <path
        d="M24 60q-6 21-2 46m10-47q-6 23-2 49m31-51q-5 26-2 52m8-51q-5 27-2 50m9-48 18 4 13 6m-31 34 29-8m-59 8h4m4 0h3m12-51 28-8"
        strokeWidth="0.95"
      />
    </svg>
  );
};
