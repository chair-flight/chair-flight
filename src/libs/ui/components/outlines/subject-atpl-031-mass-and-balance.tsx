import type { FC, SVGProps } from "react";

export const AtplMassAndBalance: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M18 75q1-6 15-9l10-6h60l18-2 11-23h8l-1 27 7 4v5l-20 1q-14 12-44 12H86.5M73 84H43q-21 0-25-9" />
      <path
        d="M33 66l6 5h10l-4-11M69 76h27L84 86H74ZM108 70l21-4h14M139 58h-6l1-17M47 84v6m34-4v4"
        strokeWidth="1.65"
      />
      {[57, 67, 77, 87, 97].map((x) => {
        return (
          <rect
            key={x}
            x={x}
            y="66"
            width="4.5"
            height="4"
            rx="1.5"
            strokeWidth="1.45"
          />
        );
      })}
      <circle cx="47" cy="93" r="3" />
      <circle cx="81" cy="94" r="4" />
      <path d="M36 91v17l-4-5m4 5 4-5M123 82v26l-4-5m4 5 4-5M81 102v9l-4-5m4 5 4-5" />
      <path
        d="M37 121h38m-33-4-5 4 5 4m28-8 5 4-5 4M87 121h36m-31-4-5 4 5 4m26-8 5 4-5 4"
        strokeWidth="1.6"
      />
    </svg>
  );
};
