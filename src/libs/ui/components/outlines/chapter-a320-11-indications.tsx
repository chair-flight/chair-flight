import type { FC, SVGProps } from "react";

export const A320Indications: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="25" y="27" width="110" height="106" rx="7" />

      <rect x="32" y="34" width="96" height="88" rx="4" strokeWidth="1.6" />
      <circle cx="80" cy="127.5" r="1.5" strokeWidth="1.4" />
      {[55, 105].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 59)`}>
            <path
              d="M-15 4a16 16 0 1 1 30 0M-12 32a12 12 0 1 1 24 0"
              strokeWidth="2"
            />
            <path
              d="M-16 0h4m-1-10 3 2M0-16v4m13 2-3 2M16 0h-4M-12 32h3M0 20v3m12 9H9"
              strokeWidth="1.5"
            />
            <path d="M0 0l9-10M0 32l5-9" />
            <circle r="1.3" fill="currentColor" stroke="none" />
            <text
              y="15"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              fontSize="9.5"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
            >
              82.4
            </text>
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        <text x="80" y="55">
          N1
        </text>
        <text x="80" y="87">
          EGT
        </text>
      </g>
      <path
        d="M38 99h84m-42 5v13m-40-11h29m-29 7h17m31-7h27m-27 7h15"
        strokeWidth="1.55"
      />
    </svg>
  );
};
