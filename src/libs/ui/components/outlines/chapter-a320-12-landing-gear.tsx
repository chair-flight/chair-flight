import type { FC, SVGProps } from "react";

export const A320LandingGear: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="19"
        y="48"
        width="122"
        height="64"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="25" cy="54" r="2" strokeWidth="0.8" />
      <path d="M24 55l2-2" strokeWidth="0.7" />
      <circle cx="25" cy="106" r="2" strokeWidth="0.8" />
      <path d="M24 107l2-2" strokeWidth="0.7" />
      <circle cx="135" cy="54" r="2" strokeWidth="0.8" />
      <path d="M134 55l2-2" strokeWidth="0.7" />
      <circle cx="135" cy="106" r="2" strokeWidth="0.8" />
      <path d="M134 107l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="64"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        LDG GEAR
      </text>
      <rect x="32" y="70" width="30" height="34" rx="2" strokeWidth="1.5" />
      <path d="M32 85h30m-24 5h18l-9 10Z" strokeWidth="1.3" />
      <text
        x="47"
        y="81"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        UNLK
      </text>
      <rect x="65" y="70" width="30" height="34" rx="2" strokeWidth="1.5" />
      <path d="M65 85h30m-24 5h18l-9 10Z" strokeWidth="1.3" />
      <text
        x="80"
        y="81"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        UNLK
      </text>
      <rect x="98" y="70" width="30" height="34" rx="2" strokeWidth="1.5" />
      <path d="M98 85h30m-24 5h18l-9 10Z" strokeWidth="1.3" />
      <text
        x="113"
        y="81"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        UNLK
      </text>
    </svg>
  );
};
