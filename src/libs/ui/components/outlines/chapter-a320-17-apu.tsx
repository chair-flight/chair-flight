import type { FC, SVGProps } from "react";

export const A320Apu: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="55"
        y="25"
        width="50"
        height="110"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="61" cy="31" r="2" strokeWidth="0.8" />
      <path d="M60 32l2-2" strokeWidth="0.7" />
      <circle cx="61" cy="129" r="2" strokeWidth="0.8" />
      <path d="M60 130l2-2" strokeWidth="0.7" />
      <circle cx="99" cy="31" r="2" strokeWidth="0.8" />
      <path d="M98 32l2-2" strokeWidth="0.7" />
      <circle cx="99" cy="129" r="2" strokeWidth="0.8" />
      <path d="M98 130l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="40"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        APU
      </text>
      <text
        x="80"
        y="57"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        MASTER SW
      </text>
      <rect
        x="67.0"
        y="61"
        width="26"
        height="20"
        rx="1.2"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path d="M69.0 71h22" strokeWidth="0.85" />
      <text
        x="80"
        y="68.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="4.7"
      >
        FAULT
      </text>
      <text
        x="80"
        y="78.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="5.3"
      >
        ON
      </text>
      <text
        x="80"
        y="99"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        START
      </text>
      <rect
        x="67.0"
        y="103"
        width="26"
        height="20"
        rx="1.2"
        strokeWidth="1.45"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path d="M69.0 113h22" strokeWidth="0.85" />
      <text
        x="80"
        y="110.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="4.7"
      >
        AVAIL
      </text>
      <text
        x="80"
        y="120.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="5.3"
      >
        ON
      </text>
    </svg>
  );
};
