import type { FC, SVGProps } from "react";

export const A320Pneumatics: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="14" y="50" width="132" height="61" rx="4" />
      {[20, 140].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="56" r="1.65" />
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
        <text x="80" y="62">
          BLEED
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        <text x="80" y="75">
          X BLEED
        </text>
        <text x="40" y="104">
          ENG 1
        </text>
        <text x="120" y="104">
          ENG 2
        </text>
      </g>
      <path
        d="M28 59h28m48 0h28M50 88h20m20 0h20M40 80v-8h14m66 8v-8h-14"
        strokeWidth="1.7"
      />
      <circle cx="80" cy="88" r="9.5" strokeWidth="1.8" />
      <path d="M71 88h18M66 80l-3-3m34 0-3 3M80 100v4" strokeWidth="1.75" />
      {[40, 120].map((x) => {
        return (
          <g key={x}>
            <circle cx={x} cy="88" r="7" strokeWidth="1.75" />
            <path d={`M${x} 81v14`} strokeWidth="1.8" />
          </g>
        );
      })}
    </svg>
  );
};
