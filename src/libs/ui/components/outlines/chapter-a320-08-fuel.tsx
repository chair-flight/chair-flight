import type { FC, SVGProps } from "react";

export const A320Fuel: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="12" y="49" width="136" height="62" rx="4" />
      {[18, 142].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="55" r="1.65" />
            <circle cx={x} cy="105" r="1.65" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        <text x="80" y="60">
          FUEL
        </text>
      </g>
      <path
        d="M28 66h35m34 0h35M28 66v5m104-5v5M58 66v5m44-5v5M28 55h32m40 0h32"
        strokeWidth="1.4"
      />
      {["L TK 1", "L TK 2", "R TK 1", "R TK 2"].map((tank, i) => {
        return (
          <g key={tank} transform={`translate(${[30, 55, 105, 130][i]} 81)`}>
            <rect
              x="-10"
              y="1"
              width="20"
              height="20"
              rx="1.4"
              strokeWidth="1.6"
            />
            <path d="M-10 11h20" strokeWidth="1.25" />
            <g
              stroke="none"
              fill="currentColor"
              fontFamily="Arial, sans-serif"
              fontSize="5.6"
              fontWeight="bold"
              textAnchor="middle"
            >
              <text y="-3" fontSize="7">
                {tank}
              </text>
              <text y="8">FAULT</text>
              <text y="18.5" fontSize="6.5">
                OFF
              </text>
            </g>
          </g>
        );
      })}
      <rect x="69" y="73" width="22" height="22" rx="1.5" strokeWidth="1.7" />
      <path d="M69 84h22" strokeWidth="1.25" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6.7"
      >
        <text x="80" y="69">
          X FEED
        </text>
        <text x="80" y="81">
          OPEN
        </text>
        <text x="80" y="92">
          ON
        </text>
      </g>
    </svg>
  );
};
