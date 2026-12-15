import type { FC, SVGProps } from "react";

export const AtplPrinciplesOfFlight: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path
        d="M34 80C34 74 43 70 57 70c22 0 39 5 67 11-30-1-52 7-75 5-9-1-15-3-15-6Z"
        strokeWidth="2.5"
      />
      <path
        d="M16 53C34 53 40 41 61 41s49 16 83 16M16 66C34 66 40 55 58 55c33 0 46 15 86 15M16 90c19 0 26 9 45 9 26 0 51-8 83-8M16 104c20 0 24 6 46 6 26 0 52-6 82-6"
        strokeWidth="1.75"
      />
      <path
        d="M138 53l6 4-6 4M138 66l6 4-6 4M138 87l6 4-6 4M138 100l6 4-6 4"
        strokeWidth="1.7"
      />
    </svg>
  );
};
