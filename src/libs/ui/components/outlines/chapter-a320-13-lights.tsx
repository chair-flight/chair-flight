import type { FC, SVGProps } from "react";

export const A320Lights: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="18"
        y="45"
        width="124"
        height="70"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="24" cy="51" r="2" strokeWidth="0.8" />
      <path d="M23 52l2-2" strokeWidth="0.7" />
      <circle cx="24" cy="109" r="2" strokeWidth="0.8" />
      <path d="M23 110l2-2" strokeWidth="0.7" />
      <circle cx="136" cy="51" r="2" strokeWidth="0.8" />
      <path d="M135 52l2-2" strokeWidth="0.7" />
      <circle cx="136" cy="109" r="2" strokeWidth="0.8" />
      <path d="M135 110l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="58"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        EXT LT
      </text>
      <text
        x="80"
        y="71"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        LAND
      </text>
      <text
        x="52"
        y="83"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        L
      </text>
      <circle cx="52" cy="98" r="7" strokeWidth="1.3" />
      <path
        d="M49 98l1-15q2-4 5 0l1 15q-3 4-7 0Z"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <text
        x="108"
        y="83"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        R
      </text>
      <circle cx="108" cy="98" r="7" strokeWidth="1.3" />
      <path
        d="M105 98l1-15q2-4 5 0l1 15q-3 4-7 0Z"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <text
        x="80"
        y="95"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="5.5"
      >
        OFF
      </text>
      <text
        x="80"
        y="106"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="5.5"
      >
        RETRACT
      </text>
    </svg>
  );
};
