import type { FC, SVGProps } from "react";

export const A320Communications: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="12" y="44" width="136" height="72" rx="4" />
      {[18, 142].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="50" r="1.65" />
            <circle cx={x} cy="110" r="1.65" />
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
        <text x="45" y="55">
          ACTIVE
        </text>
        <text x="115" y="55">
          STBY/CRS
        </text>
      </g>
      <g strokeWidth="1.65">
        <rect x="19" y="59" width="51" height="18" rx="2" />
        <rect x="90" y="59" width="51" height="18" rx="2" />
        <path d="M75 65h10l-3-3m3 9H75l3 3" />
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="11.5"
      >
        <text x="44.5" y="72">
          121.500
        </text>
        <text x="115.5" y="72">
          124.850
        </text>
      </g>
      {["VHF1", "VHF2", "VHF3"].map((radio, i) => {
        return (
          <g key={radio} transform={`translate(${32 + i * 26} 90)`}>
            <rect
              x="-11"
              y="-6"
              width="22"
              height="12"
              rx="1.5"
              strokeWidth="1.4"
            />
            <text
              y="2.4"
              textAnchor="middle"
              fontSize="6.7"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              fill="currentColor"
              stroke="none"
            >
              {radio}
            </text>
          </g>
        );
      })}
      <path d="M21 101h75M29 81h6" strokeWidth="1.5" />
      <circle cx="121" cy="95" r="13.5" strokeWidth="1.5" />
      <circle cx="121" cy="95" r="9.5" strokeWidth="1.8" />
      <path d="M118 86v18m6-18v18M108 95h3m20 0h3" strokeWidth="1.45" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        <text x="35" y="110">
          NAV
        </text>
        <text x="58" y="110">
          VOR
        </text>
        <text x="81" y="110">
          ILS
        </text>
      </g>
    </svg>
  );
};
