import type { FC, SVGProps } from "react";

export const AtplMeteorology: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M26 31h108v98H26Z" strokeWidth="1.63" />
      <path
        d="M26 63l10 1 9-8 10 4 10-5 5-8 11 2 7-7 4-11M82 129l5-8 10-3 6-7 10 1 7-10 14-1"
        strokeWidth="0.62"
      />
      <path
        d="M34 56c10-13 26-19 43-18m-39 28c8-12 20-17 33-17 13 0 23 4 30 13m-58 5c7-7 19-11 29-9 8 1 14 5 18 10m-39 0c7-4 19-5 26 0M44 107c9 3 15 12 22 22m25-35c10-5 21-1 30 4m-44 6c13-7 28-8 44 0m-37 9c12-6 25-6 38-2M111 35c9 2 15 7 23 15"
        strokeWidth="0.82"
      />
      <path
        d="M26 91c18 3 26-12 46-12 19 0 22 12 40 6 8-3 15-7 22-13"
        strokeWidth="1.43"
      />
      <path d="M41 89l4 5 3-8m9-4 5 5 2-7m17 0 1 8 6-6" strokeWidth="1.18" />
      <path d="M101 87q3-9 9-2m8-2q0-9 8-5" strokeWidth="1.18" />
    </svg>
  );
};
