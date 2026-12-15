import type { FC, SVGProps } from "react";

export const A320IceAndRainProtection: FC<SVGProps<SVGSVGElement>> = (
  props,
) => {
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
      <rect x="14" y="51" width="132" height="58" rx="4" />
      {[20, 140].map((x) => {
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
        fontSize="9"
      >
        <text x="80" y="63">
          ANTI ICE
        </text>
      </g>
      <path d="M29 60h24m54 0h24M58 71v27" strokeWidth="1.4" />
      {["WING", "ENG 1", "ENG 2"].map((unit, i) => {
        return (
          <g key={unit} transform={`translate(${[38, 81, 120][i]} 77)`}>
            <rect x="-13" width="26" height="24" rx="1.7" strokeWidth="1.9" />
            <path d="M-13 12h26" strokeWidth="1.35" />
            <g
              stroke="none"
              fill="currentColor"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              textAnchor="middle"
            >
              <text fontSize="8" y="-4">
                {unit}
              </text>
              <text fontSize="6.8" y="8.5">
                FAULT
              </text>
              <text fontSize="7.5" y="21">
                ON
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
