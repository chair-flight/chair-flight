import type { FC, SVGProps } from "react";

export const A320AirConditioningPressurisationAndVentilation: FC<
  SVGProps<SVGSVGElement>
> = (props) => {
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
      <rect x="10" y="48" width="140" height="64" rx="4" />
      {[16, 144].map((x) => {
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
        fontSize="9"
      >
        <text x="80" y="60">
          AIR COND
        </text>
      </g>
      <path d="M25 57h25m60 0h25" strokeWidth="1.35" />
      {["COCKPIT", "FWD CABIN", "AFT CABIN"].map((zone, i) => {
        return (
          <g key={zone} transform={`translate(${38 + i * 42} 91)`}>
            <text
              textAnchor="middle"
              y="-19"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              fontSize="7"
              stroke="none"
              fill="currentColor"
            >
              {zone}
            </text>
            <path d="M-12 11a16 16 0 1 1 24 0" strokeWidth="1.45" />
            <path
              d="M-14 0h-2M14 0h2M-10-10l-2-2m24 0-2 2M0-16v3"
              strokeWidth="1.65"
            />
            <circle r="10.5" strokeWidth="1.75" />
            <rect
              x="-3.2"
              y="-10"
              width="6.4"
              height="19"
              rx="3"
              strokeWidth="1.65"
            />
            <path d="M0-9v5" strokeWidth="1.55" />
          </g>
        );
      })}
    </svg>
  );
};
