import type { FC, SVGProps } from "react";

export const B737WarningSystems: FC<SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      {...props}
    >
      <rect x="16" y="50" width="128" height="60" rx="3" strokeWidth="1.7" />
      <rect
        x="19"
        y="53"
        width="122"
        height="54"
        rx="1.5"
        strokeWidth=".85"
        fill="currentColor"
        fillOpacity=".06"
      />
      <g
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="9"
        textAnchor="middle"
      >
        <text x="48" y="66">
          FLT CONT
        </text>
        <text x="112" y="66">
          ELEC
        </text>
        <text x="48" y="83">
          IRS
        </text>
        <text x="112" y="83">
          APU
        </text>
        <text x="48" y="100">
          FUEL
        </text>
        <text x="112" y="100">
          OVHT/DET
        </text>
      </g>
    </svg>
  );
};
