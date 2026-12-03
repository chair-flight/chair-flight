import type { FC, SVGProps } from "react";

export const A320AirConditioningPressurisationAndVentilation: FC<
  SVGProps<SVGSVGElement>
> = (props) => {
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
        x="10"
        y="48"
        width="140"
        height="64"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="16" cy="54" r="2" strokeWidth="0.8" />
      <path d="M15 55l2-2" strokeWidth="0.7" />
      <circle cx="16" cy="106" r="2" strokeWidth="0.8" />
      <path d="M15 107l2-2" strokeWidth="0.7" />
      <circle cx="144" cy="54" r="2" strokeWidth="0.8" />
      <path d="M143 55l2-2" strokeWidth="0.7" />
      <circle cx="144" cy="106" r="2" strokeWidth="0.8" />
      <path d="M143 107l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="60"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        AIR COND
      </text>
      <text
        x="38"
        y="73"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        COCKPIT
      </text>
      <circle cx="38" cy="89" r="10" strokeWidth="1.3" />
      <circle cx="38" cy="89" r="8" strokeWidth="0.65" />
      <path
        d="M36 80h4v13l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M25 95a15 15 0 1 1 26 0" strokeWidth="0.85" />
      <text
        x="80"
        y="73"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        FWD CABIN
      </text>
      <circle cx="80" cy="89" r="10" strokeWidth="1.3" />
      <circle cx="80" cy="89" r="8" strokeWidth="0.65" />
      <path
        d="M78 80h4v13l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M67 95a15 15 0 1 1 26 0" strokeWidth="0.85" />
      <text
        x="122"
        y="73"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        AFT CABIN
      </text>
      <circle cx="122" cy="89" r="10" strokeWidth="1.3" />
      <circle cx="122" cy="89" r="8" strokeWidth="0.65" />
      <path
        d="M120 80h4v13l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M109 95a15 15 0 1 1 26 0" strokeWidth="0.85" />
    </svg>
  );
};
