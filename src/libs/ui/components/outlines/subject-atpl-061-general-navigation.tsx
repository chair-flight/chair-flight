import type { FC, SVGProps } from "react";

export const AtplGeneralNavigation: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <circle cx="80" cy="80" r="46" strokeWidth="2.4" />
      <g strokeWidth="1.55">
        <path d="M80 34C50 50 50 110 80 126M80 34c30 16 30 76 0 92M80 34v21m0 22v49M34 80h92M40 57q14 6 29 7.5M104 62q8-2 16-5M40 103q40-17 80 0" />
      </g>
      <path d="M50 90q9-12 21-19m27-12 10-4" strokeWidth="2.75" />
      <circle cx="48" cy="93" r="3.5" />
      <circle cx="111" cy="54" r="3.5" />
      <path
        d="M-10-2h6l-3-9h3l6 9h6q7 2 0 4H2l-6 9h-3l3-9h-6l-3 3h-2l1-5-1-5h2Z"
        transform="translate(85 64) rotate(-23)"
        stroke="none"
        fill="currentColor"
      />
    </svg>
  );
};
