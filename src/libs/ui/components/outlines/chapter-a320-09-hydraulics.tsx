import type { FC, SVGProps } from "react";

export const A320Hydraulics: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        y="42"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        HYD
      </text>
      <text
        x="36"
        y="60"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        GREEN
      </text>
      <rect x="21" y="65" width="30" height="18" rx="1" strokeWidth="1.5" />
      <text
        x="36"
        y="78"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        3000
      </text>
      <path d="M36 83v7m0 14v10m-8 0h16m-14 4h12m-10 4h8" strokeWidth="1.4" />
      <circle cx="36" cy="97" r="7" strokeWidth="1.3" />
      <path d="M32 100l4-7 4 7Z" strokeWidth="1" />
      <text
        x="80"
        y="60"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        BLUE
      </text>
      <rect x="65" y="65" width="30" height="18" rx="1" strokeWidth="1.5" />
      <text
        x="80"
        y="78"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        3000
      </text>
      <path d="M80 83v7m0 14v10m-8 0h16m-14 4h12m-10 4h8" strokeWidth="1.4" />
      <circle cx="80" cy="97" r="7" strokeWidth="1.3" />
      <path d="M76 100l4-7 4 7Z" strokeWidth="1" />
      <text
        x="124"
        y="60"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        YELLOW
      </text>
      <rect x="109" y="65" width="30" height="18" rx="1" strokeWidth="1.5" />
      <text
        x="124"
        y="78"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        3000
      </text>
      <path d="M124 83v7m0 14v10m-8 0h16m-14 4h12m-10 4h8" strokeWidth="1.4" />
      <circle cx="124" cy="97" r="7" strokeWidth="1.3" />
      <path d="M120 100l4-7 4 7Z" strokeWidth="1" />
      <path d="M44 97h9m4 0h5m36 0h4m4 0h10" strokeWidth="1" />
    </svg>
  );
};
