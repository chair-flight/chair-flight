import type { FC, SVGProps } from "react";

export const AtplPerformance: FC<SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <g transform="translate(-3 23)">
        <path
          d="M29 19v76h108m-111-72 3-4 3 4m101 69 4 3-4 3"
          strokeWidth="1.46"
        />
        <path d="M35 87c27-1 37-23 53-37s27-14 44-24" strokeWidth="1.68" />
        <path d="M35 91c27-1 42-11 58-23s27-15 39-18" strokeWidth="0.98" />
        <path
          d="M26 82h3m-3-11h3m-3-11h3m-3-11h3m-3-11h3m11 60v-3m13 3v-3m13 3v-3m13 3v-3m13 3v-3m13 3v-3m13 3v-3"
          strokeWidth="0.84"
        />
        <circle cx="105" cy="38" r="2.3" strokeWidth="0.98" />
      </g>
    </svg>
  );
};
