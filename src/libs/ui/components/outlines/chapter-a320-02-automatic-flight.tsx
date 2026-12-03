import type { FC, SVGProps } from "react";

export const A320AutomaticFlight: FC<SVGProps<SVGSVGElement>> = (props) => {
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
        x="7"
        y="51"
        width="146"
        height="58"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="13" cy="57" r="2" strokeWidth="0.8" />
      <path d="M12 58l2-2" strokeWidth="0.7" />
      <circle cx="13" cy="103" r="2" strokeWidth="0.8" />
      <path d="M12 104l2-2" strokeWidth="0.7" />
      <circle cx="147" cy="57" r="2" strokeWidth="0.8" />
      <path d="M146 58l2-2" strokeWidth="0.7" />
      <circle cx="147" cy="103" r="2" strokeWidth="0.8" />
      <path d="M146 104l2-2" strokeWidth="0.7" />
      <rect x="17" y="63" width="70" height="17" rx="2" strokeWidth="1.5" />
      <rect x="94" y="63" width="50" height="17" rx="2" strokeWidth="1.5" />
      <text
        x="37"
        y="61"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        SPD
      </text>
      <text
        x="71"
        y="61"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        HDG
      </text>
      <text
        x="116"
        y="61"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6"
      >
        ALT
      </text>
      <text
        x="52"
        y="76"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="13"
      >
        250 180
      </text>
      <text
        x="119"
        y="76"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="13"
      >
        10000
      </text>
      <circle cx="35" cy="95" r="8" strokeWidth="1.3" />
      <circle cx="35" cy="95" r="6" strokeWidth="0.65" />
      <path
        d="M33 88h4v11l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="70" cy="95" r="8" strokeWidth="1.3" />
      <circle cx="70" cy="95" r="6" strokeWidth="0.65" />
      <path
        d="M68 88h4v11l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="118" cy="95" r="8" strokeWidth="1.3" />
      <circle cx="118" cy="95" r="6" strokeWidth="0.65" />
      <path
        d="M116 88h4v11l-2 2-2-2Z"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M93 89v11m-3-8 3-3 3 3" strokeWidth="1" />
    </svg>
  );
};
