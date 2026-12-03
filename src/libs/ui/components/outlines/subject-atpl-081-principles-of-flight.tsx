import type { FC, SVGProps } from "react";

export const AtplPrinciplesOfFlight: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path
        d="M16 53C31 53 40 42 60 41C88 39 111 55 144 57M16 64C33 64 41 52 62 52C90 51 113 68 144 68M16 82C30 82 35 87 46 91C72 101 112 94 144 96M16 101C33 101 41 109 60 110C86 112 117 106 144 107"
        strokeWidth="0.95"
      />
      <path d="m139 54 5 3-5 3" strokeWidth="0.95" />
      <path
        d="M34 80C34 76.6 39 73.7 47 72.1C67 68 94 73 124 80C95 81.5 64 85.6 46 85C38.5 84.7 34 83.2 34 80Z"
        transform="rotate(11 79 80)"
        strokeWidth="1.66"
      />
    </svg>
  );
};
