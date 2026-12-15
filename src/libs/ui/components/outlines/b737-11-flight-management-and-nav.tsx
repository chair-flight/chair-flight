import type { FC, SVGProps } from "react";

export const B737FlightManagementAndNav: FC<SVGProps<SVGSVGElement>> = (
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
      <rect x="38" y="18" width="84" height="126" rx="5" />

      <rect x="50" y="24" width="60" height="47" rx="1.5" strokeWidth="1.8" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6.5"
      >
        <text x="80" y="32">
          ACT RTE LEGS
        </text>
      </g>
      {[33, 39.5, 46, 52.5, 59, 65.5].map((y) => {
        return (
          <g key={y} strokeWidth="1.3">
            <rect x="42" y={y - 1.4} width="5" height="2.8" rx=".7" />
            <rect x="113" y={y - 1.4} width="5" height="2.8" rx=".7" />
          </g>
        );
      })}
      <path
        d="M55 39h15m20 0h15M55 47h19m16 0h15M55 55h15m20 0h15M55 64h50"
        strokeWidth="1.4"
      />
      {[44, 56.5, 69, 81.5, 94, 106.5].map((x) => {
        return (
          <g key={x} strokeWidth="1.5">
            <rect x={x} y="76" width="9.5" height="5.5" rx="1" />
            <rect x={x} y="85" width="9.5" height="5.5" rx="1" />
          </g>
        );
      })}
      <path d="M44 95h26v6H44Zm13 0v6" strokeWidth="1.55" />
      {[107, 116, 125, 134].map((y) => {
        return (
          <g key={y} strokeWidth="1.55">
            <circle cx="47" cy={y} r="3" />
            <circle cx="57" cy={y} r="3" />
            <circle cx="67" cy={y} r="3" />
          </g>
        );
      })}
      {[95, 102.8, 110.6, 118.4, 126.2, 134].map((y) => {
        return (
          <g key={y} strokeWidth="1.4">
            {[76, 84.5, 93, 101.5, 110].map((x) => {
              return (
                <rect key={x} x={x} y={y} width="5.7" height="5" rx=".8" />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};
