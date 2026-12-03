import type { FC, SVGProps } from "react";

export const A320Communications: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="12"
        y="44"
        width="136"
        height="72"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="18" cy="50" r="2" strokeWidth="0.8" />
      <path d="M17 51l2-2" strokeWidth="0.7" />
      <circle cx="18" cy="110" r="2" strokeWidth="0.8" />
      <path d="M17 111l2-2" strokeWidth="0.7" />
      <circle cx="142" cy="50" r="2" strokeWidth="0.8" />
      <path d="M141 51l2-2" strokeWidth="0.7" />
      <circle cx="142" cy="110" r="2" strokeWidth="0.8" />
      <path d="M141 111l2-2" strokeWidth="0.7" />
      <text
        x="44"
        y="55"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ACTIVE
      </text>
      <text
        x="116"
        y="55"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        STBY/CRS
      </text>
      <rect x="20" y="59" width="48" height="14" rx="2" strokeWidth="1.5" />
      <rect x="92" y="59" width="48" height="14" rx="2" strokeWidth="1.5" />
      <text
        x="44"
        y="69"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        121.500
      </text>
      <text
        x="116"
        y="69"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        124.850
      </text>
      <rect x="72" y="59" width="16" height="14" rx="2" strokeWidth="1.5" />
      <path d="M75 66h10m-3-3 3 3-3 3" strokeWidth="1" />
      <rect x="21" y="82" width="16" height="10" rx="1" strokeWidth="1.5" />
      <text
        x="29"
        y="89"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="4.6"
      >
        VHF1
      </text>
      <rect x="42" y="82" width="16" height="10" rx="1" strokeWidth="1.5" />
      <text
        x="50"
        y="89"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="4.6"
      >
        VHF2
      </text>
      <rect x="63" y="82" width="16" height="10" rx="1" strokeWidth="1.5" />
      <text
        x="71"
        y="89"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="4.6"
      >
        VHF3
      </text>
      <circle cx="118" cy="94" r="12" strokeWidth="1.3" />
      <circle cx="118" cy="94" r="10" strokeWidth="0.65" />
      <path
        d="M116 83h4v15l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="118" cy="94" r="7" strokeWidth="1.3" />
      <path d="M21 100h66" strokeWidth="0.8" />
      <text
        x="51"
        y="109"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        NAV VOR ILS
      </text>
    </svg>
  );
};
