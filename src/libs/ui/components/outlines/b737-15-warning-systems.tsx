import type { FC, SVGProps } from "react";

export const B737WarningSystems: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="16" y="50" width="128" height="60" rx="3" />

      <rect x="20" y="54" width="120" height="52" rx="1.5" strokeWidth="1.6" />
      <path d="M80 54v52M20 71.5h120M20 88.5h120" strokeWidth="1.35" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        <text x="50" y="66">
          FLT CONT
        </text>
        <text x="110" y="66">
          ELEC
        </text>
        <text x="50" y="83.5">
          IRS
        </text>
        <text x="110" y="83.5">
          APU
        </text>
        <text x="50" y="100.5">
          FUEL
        </text>
        <text x="110" y="100.5">
          OVHT/DET
        </text>
      </g>
    </svg>
  );
};
