import type { FC, SVGProps } from "react";

export const A320Navigation: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="16" y="39" width="128" height="82" rx="4" />
      {[22, 138].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="45" r="1.65" />
            <circle cx={x} cy="115" r="1.65" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        <text x="80" y="52">
          ADIRS
        </text>
      </g>
      <path d="M30 48h24m52 0h24" strokeWidth="1.4" />
      {[1, 3, 2].map((n, i) => {
        return (
          <g key={n} transform={`translate(${40 + i * 40} 83)`}>
            <g
              fill="currentColor"
              stroke="none"
              textAnchor="middle"
              fontSize="8"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
            >
              <text y="-20">IR {n}</text>
              <text y="28">ADR {n}</text>
            </g>
            <path d="M-16-5l4-2m4-8 2 4m10-5-1 4m10 1-3 3" strokeWidth="1.8" />
            <circle r="10.5" strokeWidth="1.8" />
            <path d="M-4-10v20M4-10v20M0-10v5M-10 15h20" strokeWidth="1.65" />
          </g>
        );
      })}
    </svg>
  );
};
