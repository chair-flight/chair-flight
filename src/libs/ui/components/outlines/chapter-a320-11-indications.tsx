import type { FC, SVGProps } from "react";

export const A320Indications: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="25"
        y="27"
        width="110"
        height="106"
        rx="7"
        strokeWidth="1.9"
        fill="currentColor"
        fillOpacity="0.045"
      />
      <rect x="32" y="34" width="96" height="88" rx="5" strokeWidth="1.4" />
      <path d="M43 65a15 15 0 1 1 27 3m-13-7 9-10" strokeWidth="1.6" />
      <text
        x="57"
        y="77"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        82.4
      </text>
      <path d="M89 65a15 15 0 1 1 27 3m-13-7 9-10" strokeWidth="1.6" />
      <text
        x="103"
        y="77"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        82.4
      </text>
      <text
        x="80"
        y="50"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        N1
      </text>
      <text
        x="80"
        y="85"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        EGT
      </text>
      <path d="M47 95a11 11 0 1 1 20 0m-10-4 7-6" strokeWidth="1.2" />
      <path d="M93 95a11 11 0 1 1 20 0m-10-4 7-6" strokeWidth="1.2" />
      <path d="M38 102h84m-80 6h28m-28 5h19m35-5h22" strokeWidth="1.1" />
      <circle cx="80" cy="127" r="1.6" strokeWidth="1.3" />
    </svg>
  );
};
