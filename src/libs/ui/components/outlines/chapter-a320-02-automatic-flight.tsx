import type { FC, SVGProps } from "react";

export const A320AutomaticFlight: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="7" y="51" width="146" height="58" rx="4" />
      {[13, 147].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="57" r="1.65" />
            <circle cx={x} cy="103" r="1.65" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7.5"
      >
        <text x="33" y="61">
          SPD
        </text>
        <text x="69" y="61">
          HDG
        </text>
        <text x="121" y="61">
          ALT
        </text>
      </g>
      <path d="M17 65h70v15H17ZM98 65h44v15H98Z" strokeWidth="1.7" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="12"
      >
        <text x="34" y="77">
          250
        </text>
        <text x="69" y="77">
          180
        </text>
        <text x="120" y="77">
          10000
        </text>
      </g>
      <path d="M50 68v9m42 21V87l-4 4m4-4 4 4" strokeWidth="1.45" />
      {[34, 69, 120].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 94)`}>
            <circle r="9" strokeWidth="1.7" />
            <path d="M-4-8v16M4-8v16M0-8v4" strokeWidth="1.55" />
          </g>
        );
      })}
      <path d="M106 92h-4v5h4m28-5h4v5h-4" strokeWidth="1.4" />
    </svg>
  );
};
