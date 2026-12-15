import type { FC, SVGProps } from "react";

export const B737FireProtection: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="12" y="48" width="136" height="65" rx="2" />

      {[25, 61, 99].map((x) => {
        return (
          <g key={x} strokeWidth="1.5">
            {[55, 63, 71].map((y) => {
              return (
                <rect key={y} x={x - 7} y={y} width="14" height="5" rx="1" />
              );
            })}
          </g>
        );
      })}
      {[44, 80, 116].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect
              x="-8.5"
              y="64"
              width="17"
              height="41"
              rx="2.5"
              strokeWidth="2"
            />
            <path d="M-5 72q5-5 10 0M-5 100h10" strokeWidth="1.5" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="17"
      >
        <text x="44" y="92">
          1
        </text>
        <text x="116" y="92">
          2
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8.5"
      >
        <text x="80" y="81">
          A
        </text>
        <text x="80" y="89">
          P
        </text>
        <text x="80" y="97">
          U
        </text>
      </g>
      <path
        d="M22 95a5.5 5.5 0 1 0 6 0m-6 3v-6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0Z"
        strokeWidth="1.7"
      />
      <g strokeWidth="1.6">
        <circle cx="130" cy="93" r="2.7" />
        <circle cx="139" cy="93" r="2.7" />
        <circle cx="134.5" cy="101" r="2.7" />
      </g>
    </svg>
  );
};
