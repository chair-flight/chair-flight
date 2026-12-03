import type { FC, SVGProps } from "react";

export const A320Pneumatics: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect
        x="14"
        y="50"
        width="132"
        height="61"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="20" cy="56" r="2" strokeWidth="0.8" />
      <path d="M19 57l2-2" strokeWidth="0.7" />
      <circle cx="20" cy="105" r="2" strokeWidth="0.8" />
      <path d="M19 106l2-2" strokeWidth="0.7" />
      <circle cx="140" cy="56" r="2" strokeWidth="0.8" />
      <path d="M139 57l2-2" strokeWidth="0.7" />
      <circle cx="140" cy="105" r="2" strokeWidth="0.8" />
      <path d="M139 106l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="62"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        BLEED
      </text>
      <path d="M29 87h39m24 0h39M40 87V73h12m68 14V73h-12" strokeWidth="1.6" />
      <circle cx="80" cy="87" r="10" strokeWidth="1.3" />
      <path d="M72 87h16" strokeWidth="1.5" />
      <text
        x="80"
        y="74"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        X BLEED
      </text>
      <text
        x="39"
        y="101"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ENG 1
      </text>
      <text
        x="120"
        y="101"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ENG 2
      </text>
    </svg>
  );
};
