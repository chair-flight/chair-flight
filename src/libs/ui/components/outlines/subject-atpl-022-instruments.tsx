import type { FC, SVGProps } from "react";

export const AtplInstruments: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="35" y="35" width="90" height="90" rx="9" />
      <path d="M42 45l3-3m70 3 3-3M42 118l3-3m70 3 3-3" strokeWidth="1.8" />
      <circle cx="80" cy="80" r="39" strokeWidth="1.55" />
      <g transform="translate(80 80)">
        {[-60, -45, -30, -20, -10, 10, 20, 30, 45, 60].map((angle) => {
          return (
            <path
              key={angle}
              d={angle % 30 ? "M0-35v4" : "M0-35v7"}
              transform={`rotate(${angle})`}
              strokeWidth="1.7"
            />
          );
        })}
        <path d="M-4-35h8l-4 5Z" fill="currentColor" stroke="none" />
        <g transform="rotate(-17)" strokeWidth="1.55">
          <path d="M-38 0h76M-7-8H7M-12-15h24M-5-21H5M-7 8H7M-12 15h24M-5 21H5" />
          <path d="M-3-25l3-4 3 4" />
        </g>
        <path d="M-31 0h16v6M31 0H15v6M-1.6 0h3.2" strokeWidth="3.3" />
        <path d="M-11 29q11 4 22 0" strokeWidth="1.6" />
        <circle cy="30" r="2" fill="currentColor" />
      </g>
    </svg>
  );
};
