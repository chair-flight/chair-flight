import type { FC, SVGProps } from "react";

export const A320Navigation: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="16"
        y="39"
        width="128"
        height="82"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="22" cy="45" r="2" strokeWidth="0.8" />
      <path d="M21 46l2-2" strokeWidth="0.7" />
      <circle cx="22" cy="115" r="2" strokeWidth="0.8" />
      <path d="M21 116l2-2" strokeWidth="0.7" />
      <circle cx="138" cy="45" r="2" strokeWidth="0.8" />
      <path d="M137 46l2-2" strokeWidth="0.7" />
      <circle cx="138" cy="115" r="2" strokeWidth="0.8" />
      <path d="M137 116l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="52"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        ADIRS
      </text>
      <text
        x="43"
        y="67"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        IR 1
      </text>
      <circle cx="43" cy="87" r="9" strokeWidth="1.3" />
      <circle cx="43" cy="87" r="7" strokeWidth="0.65" />
      <path
        d="M41 79h4v12l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M31 83l-2-2m14-7v-3m12 11 2-2" strokeWidth="1" />
      <text
        x="43"
        y="107"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ADR 1
      </text>
      <text
        x="80"
        y="67"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        IR 3
      </text>
      <circle cx="80" cy="87" r="9" strokeWidth="1.3" />
      <circle cx="80" cy="87" r="7" strokeWidth="0.65" />
      <path
        d="M78 79h4v12l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M68 83l-2-2m14-7v-3m12 11 2-2" strokeWidth="1" />
      <text
        x="80"
        y="107"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ADR 3
      </text>
      <text
        x="117"
        y="67"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        IR 2
      </text>
      <circle cx="117" cy="87" r="9" strokeWidth="1.3" />
      <circle cx="117" cy="87" r="7" strokeWidth="0.65" />
      <path
        d="M115 79h4v12l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M105 83l-2-2m14-7v-3m12 11 2-2" strokeWidth="1" />
      <text
        x="117"
        y="107"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ADR 2
      </text>
    </svg>
  );
};
