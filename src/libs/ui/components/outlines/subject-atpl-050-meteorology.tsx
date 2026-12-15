import type { FC, SVGProps } from "react";

export const AtplMeteorology: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="26" y="31" width="108" height="98" rx="3" />
      <path
        d="M27 60l9 2 10-8 9 4 9-5 6-9 9 2 8-6 4-9M84 129l6-9 11-3 7-9 12 2 5-9 9-1M38 107l9 4 12 17"
        strokeWidth="1.4"
      />
      <path
        d="M33 54Q48 36 73 37M39 66q13-19 35-16 20-2 32 13M49 68q18-20 43-3M55 71q11-9 23-3M91 97q14-5 29 1M81 107q15-9 33-4M109 37q12 4 18 13"
        strokeWidth="1.6"
      />
      <path d="M26 89C46 91 56 74 75 78S108 97 134 71" />
      <path
        d="M38 88l7 6 2-9M55 81l7 6 2-9M77 79l1 8 7-5M96 86q7-11 11 0M115 84q1-12 10-5"
        strokeWidth="1.85"
      />
    </svg>
  );
};
