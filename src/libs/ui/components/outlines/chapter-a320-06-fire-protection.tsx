import type { FC, SVGProps } from "react";

export const A320FireProtection: FC<SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <text
        x="80"
        y="45"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        ENG 1
      </text>
      <rect x="28" y="52" width="104" height="62" rx="5" strokeWidth="1.9" />
      <rect
        x="33"
        y="58"
        width="94"
        height="51"
        rx="3"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.045"
      />
      <rect
        x="39"
        y="66"
        width="82"
        height="35"
        rx="3"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.09"
      />
      <rect x="37" y="49" width="18" height="8" rx="2" strokeWidth="1.5" />
      <rect x="105" y="49" width="18" height="8" rx="2" strokeWidth="1.5" />
      <text
        x="80"
        y="90"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="19"
      >
        FIRE
      </text>
      <path d="M45 69h13m45 29h12M74 113v4h12v-4" strokeWidth="1" />
    </svg>
  );
};
