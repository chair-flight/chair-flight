import type { FC, SVGProps } from "react";

export const B737Communications: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="17" y="44" width="126" height="72" rx="3" />
      {[23, 137].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="50" r="1.65" />
            <circle cx={x} cy="110" r="1.65" />
          </g>
        );
      })}

      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        <text x="49" y="55">
          ACTIVE
        </text>
        <text x="111" y="55">
          STANDBY
        </text>
      </g>
      <rect x="24" y="59" width="49" height="17" rx="2" strokeWidth="1.8" />
      <rect x="87" y="59" width="49" height="17" rx="2" strokeWidth="1.8" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="11"
      >
        <text x="48.5" y="71.5">
          120.000
        </text>
        <text x="111.5" y="71.5">
          121.150
        </text>
      </g>
      <path d="M76 65h8l-3-3m3 8h-8l3 3" strokeWidth="1.6" />
      <rect x="29" y="81" width="69" height="30" rx="2" strokeWidth="1.55" />
      {[42.5, 63.5, 84.5].map((x) => {
        return (
          <g key={x} strokeWidth="1.5">
            <rect x={x - 8.5} y="85" width="17" height="9" rx="1" />
            <rect x={x - 8.5} y="98" width="17" height="9" rx="1" />
          </g>
        );
      })}
      <path d="M38.5 88h8" />
      <circle cx="118" cy="95" r="13.5" strokeWidth="1.8" />
      <circle cx="118" cy="95" r="9.5" strokeWidth="1.6" />
      <path d="m113 100 10-10" />
    </svg>
  );
};
