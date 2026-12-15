import type { FC, SVGProps } from "react";

export const B737AutomaticFlight: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="11" y="51" width="138" height="58" rx="3" />

      {[35, 80, 125].map((x) => {
        return (
          <rect
            key={x}
            x={x - 17}
            y="64"
            width="34"
            height="14"
            rx="1.5"
            strokeWidth="1.65"
          />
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
        <text x="35" y="61">
          IAS/MACH
        </text>
        <text x="80" y="61">
          HEADING
        </text>
        <text x="125" y="61">
          ALTITUDE
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        <text x="35" y="75">
          250
        </text>
        <text x="80" y="75">
          130
        </text>
        <text x="125" y="75">
          37000
        </text>
      </g>
      <circle cx="80" cy="88" r="8.2" strokeWidth="1.45" />
      {[35, 80, 125].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 88)`} strokeWidth="1.7">
            <circle r="5.5" />
            <path d="m-2.5 2.5 5-5" />
            <rect
              x="-14"
              y="9.5"
              width="28"
              height="8"
              rx="1.5"
              strokeWidth="1.35"
            />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        <text x="35" y="103.6">
          SPEED
        </text>
        <text x="80" y="103.6">
          HDG SEL
        </text>
        <text x="125" y="103.6">
          ALT HLD
        </text>
      </g>
    </svg>
  );
};
