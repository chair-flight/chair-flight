import type { FC, SVGProps } from "react";

export const B737FlightInstrumentsAndDisplays: FC<SVGProps<SVGSVGElement>> = (
  props,
) => {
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
        x="28"
        y="24"
        width="104"
        height="111"
        rx="3"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.025"
      />
      <rect
        x="44"
        y="29"
        width="72"
        height="9"
        rx="1"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M68 29v9m24-9v9" strokeWidth="1" />
      <text
        x="56"
        y="35.6"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="4.8"
      >
        N1
      </text>
      <text
        x="80"
        y="35.6"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="4.8"
      >
        LNAV
      </text>
      <text
        x="104"
        y="35.6"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="4.8"
      >
        VNAV PTH
      </text>
      <rect x="54" y="47" width="51" height="61" rx="6" strokeWidth="1.3" />
      <path
        d="M55 77h49v24q0 6-6 6H61q-6 0-6-6Z"
        strokeWidth="0.8"
        fill="currentColor"
        fillOpacity="0.17"
      />
      <path
        d="m59 54 3 3m6-7 2 3m22 0 2-3m4 7 3-3m-24-5 3-5 3 5Z"
        strokeWidth="1"
      />
      <path
        d="M73 62h14m-11 5h8m-13 6h18m-16 12h14m-11 5h8M56 77h12v4h3v-4m32 0H91v4h-3v-4"
        strokeWidth="1.4"
      />
      <rect
        x="34"
        y="43"
        width="13"
        height="70"
        rx="1"
        strokeWidth="0.9"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <rect
        x="108"
        y="43"
        width="13"
        height="70"
        rx="1"
        strokeWidth="0.9"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path d="M43 47h3" strokeWidth="0.9" />
      <path d="M43 54h3" strokeWidth="0.9" />
      <path d="M43 61h3" strokeWidth="0.9" />
      <path d="M43 68h3" strokeWidth="0.9" />
      <path d="M43 75h3" strokeWidth="0.9" />
      <path d="M43 82h3" strokeWidth="0.9" />
      <path d="M43 89h3" strokeWidth="0.9" />
      <path d="M43 96h3" strokeWidth="0.9" />
      <path d="M43 103h3" strokeWidth="0.9" />
      <path d="M43 110h3" strokeWidth="0.9" />
      <path d="M108 47h3" strokeWidth="0.9" />
      <path d="M108 54h3" strokeWidth="0.9" />
      <path d="M108 61h3" strokeWidth="0.9" />
      <path d="M108 68h3" strokeWidth="0.9" />
      <path d="M108 75h3" strokeWidth="0.9" />
      <path d="M108 82h3" strokeWidth="0.9" />
      <path d="M108 89h3" strokeWidth="0.9" />
      <path d="M108 96h3" strokeWidth="0.9" />
      <path d="M108 103h3" strokeWidth="0.9" />
      <path d="M108 110h3" strokeWidth="0.9" />
      <path d="M31 73h13l5 4-5 4H31Zm93 0h-13l-4 4 4 4h13Z" strokeWidth="1.2" />
      <path
        d="M52 126q27-29 55 0m-27-13v8m-15-3 2 4m26-4-2 4"
        strokeWidth="1.3"
      />
    </svg>
  );
};
