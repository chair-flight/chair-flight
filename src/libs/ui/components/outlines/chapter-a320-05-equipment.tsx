import type { FC, SVGProps } from "react";

export const A320Equipment: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M65 53l-3-10q-1-4 4-6l17-6q5-1 7 3l4 14M62 81l-5-19q-1-5 4-7l27-8q6-2 8 5l5 23M102 85l1 7" />
      <path
        d="M62 58l5 21m2-18 17-5q4-1 5 5l5 26M71 69l14-4M72 74l14-4M76 84l12-3"
        strokeWidth="1.5"
      />
      <path d="M99 77l11-4q4-1 4 4l-1 4-13 5M52 84l19-5q4-1 5 4l-1 4-21 6ZM55 93v4m15-9v3m39-8v13" />
      <path d="M54 97l38-9 17 10q5 4 1 7l-30 10-27-12q-4-4 1-6ZM54 104l2 7 24 11 31-10v-8M65 115v6l14 7 22-7v-5m-38 6-5 4 19 8 30-9-6-3" />
      <path
        d="M62 98l18 9 23-7M80 115v6M88 89l-6 9-7-6M74 98l6 3"
        strokeWidth="1.55"
      />
    </svg>
  );
};
