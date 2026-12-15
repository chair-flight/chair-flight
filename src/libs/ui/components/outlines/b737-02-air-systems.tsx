import type { FC, SVGProps } from "react";

export const B737AirSystems: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="25" y="27" width="110" height="107" rx="4" />
      {[31, 129].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="33" r="1.65" />
            <circle cx={x} cy="128" r="1.65" />
          </g>
        );
      })}

      <circle cx="80" cy="56" r="23" strokeWidth="1.8" />
      <circle cx="80" cy="56" r="2.6" strokeWidth="1.65" />
      {[-120, -90, -60, -30, 0, 30, 60, 90, 120].map((angle) => {
        return (
          <path
            key={angle}
            d="M80 37v3.5"
            transform={`rotate(${angle} 80 56)`}
            strokeWidth="1.6"
          />
        );
      })}
      <path d="M77.8 54.6 67 47m14.7 7.1 7.5-10.4" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7.5"
      >
        <text x="80" y="70">
          PSI
        </text>
        <text x="44" y="89">
          L PACK
        </text>
        <text x="116" y="89">
          R PACK
        </text>
        <text x="80" y="94">
          ISOLATION
        </text>
        <text x="80" y="103">
          VALVE
        </text>
      </g>
      <path d="M44 111v7h23m26 0h23v-7" strokeWidth="1.55" />
      {[
        [44, 102],
        [80, 118],
        [116, 102],
      ].map(([x, y]) => {
        return (
          <g key={x} transform={`translate(${x} ${y})`} strokeWidth="1.75">
            <path d="M-3.2-5.7a6.6 6.6 0 1 0 6.4 0" />
            <rect x="-3.2" y="-9" width="6.4" height="12" rx="3.2" />
            <path d="M-2.8-4h5.6" strokeWidth="1.3" />
          </g>
        );
      })}
    </svg>
  );
};
