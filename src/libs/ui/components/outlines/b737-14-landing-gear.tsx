import type { FC, SVGProps } from "react";

export const B737LandingGear: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="51" y="19" width="58" height="125" rx="3" />
      {[57, 103].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="25" r="1.65" />
            <circle cx={x} cy="138" r="1.65" />
          </g>
        );
      })}

      {[
        [80, 26],
        [65, 42],
        [95, 42],
      ].map(([x, y]) => {
        return (
          <g key={x} transform={`translate(${x} ${y})`} strokeWidth="1.6">
            <rect x="-7.5" width="15" height="5.5" rx="1" />
            <rect x="-7.5" y="8" width="15" height="5.5" rx="1" />
          </g>
        );
      })}
      <rect x="70" y="61" width="22" height="75" rx="10" strokeWidth="1.85" />
      <path d="M81 67v11m0 33v18" />
      <path d="M78 99v12h6V99m-7 11h8" strokeWidth="1.65" />
      <rect x="74" y="78" width="14" height="22" rx="5" strokeWidth="1.85" />
      <path
        d="M78 79v20m6-20v20m-6-16h6m-6 4h6m-6 4h6m-6 4h6"
        strokeWidth="1.35"
      />
      <circle cx="81" cy="130" r="2.5" strokeWidth="1.45" />
      <path d="M96 68h5m-5 21h5m-5 37h5" strokeWidth="1.8" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        <text x="61" y="70">
          UP
        </text>
        <text x="61" y="91">
          OFF
        </text>
        <text x="61" y="128">
          DN
        </text>
      </g>
    </svg>
  );
};
