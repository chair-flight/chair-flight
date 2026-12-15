import type { FC, SVGProps } from "react";

export const A320LandingGear: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="19" y="48" width="122" height="64" rx="4" />
      {[25, 135].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="54" r="1.65" />
            <circle cx={x} cy="106" r="1.65" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9.5"
      >
        <text x="80" y="61">
          LDG GEAR
        </text>
      </g>
      <path d="M33 57h16m62 0h16" strokeWidth="1.4" />
      {[46, 80, 114].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 68)`}>
            <rect x="-14" width="28" height="35" rx="2" strokeWidth="1.85" />
            <path d="M-14 14h28" strokeWidth="1.6" />
            <path d="M-9 19H9L0 30Z" strokeWidth="2.15" />
            <text
              textAnchor="middle"
              y="10"
              fontSize="8"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              fill="currentColor"
              stroke="none"
            >
              UNLK
            </text>
          </g>
        );
      })}
    </svg>
  );
};
