import type { FC, SVGProps } from "react";

export const A320Lights: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="18" y="45" width="124" height="70" rx="4" />
      {[24, 136].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="51" r="1.65" />
            <circle cx={x} cy="109" r="1.65" />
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
        <text x="80" y="57">
          EXT LT
        </text>
        <text x="80" y="71">
          LAND
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7.5"
      >
        <text x="45" y="73">
          L
        </text>
        <text x="115" y="73">
          R
        </text>
        <text x="80" y="83">
          ON
        </text>
        <text x="80" y="94">
          OFF
        </text>
        <text x="80" y="105">
          RETRACT
        </text>
      </g>
      <path d="M32 54h23m50 0h23M39 64H64m32 0h25" strokeWidth="1.45" />
      <path
        d="M57 82h3m-3 11h3m-3 11h3m40-22h3m-3 11h3m-3 11h3"
        strokeWidth="1.45"
      />
      {[45, 115].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 95)`}>
            <path d="M-6-7a9 9 0 1 0 12 0" strokeWidth="1.6" />
            <path d="M-5-12h10l1 12q-6 6-12 0Z" strokeWidth="1.85" />
            <rect
              x="-6"
              y="-16"
              width="12"
              height="6"
              rx="2"
              strokeWidth="1.7"
            />
            <path d="M-1 0h2" strokeWidth="1.45" />
          </g>
        );
      })}
    </svg>
  );
};
