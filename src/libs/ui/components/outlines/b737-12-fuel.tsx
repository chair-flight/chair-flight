import type { FC, SVGProps } from "react";

export const B737Fuel: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="34" y="22" width="92" height="115" rx="2" />

      {[42, 99].map((x) => {
        return (
          <g key={x} strokeWidth="1.55">
            {[29, 37, 45].map((y) => {
              return <rect key={y} x={x} y={y} width="19" height="5" rx="1" />;
            })}
          </g>
        );
      })}
      <circle cx="80" cy="40" r="13.5" strokeWidth="1.75" />
      <path
        d="M72 46l1.8-1.5M70 38l2 .4M76 31l1 2m10-1-1 2m4 5h-2"
        strokeWidth="1.45"
      />
      <path d="m81 41-5-6" strokeWidth="1.85" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6.5"
      >
        <text x="81" y="49">
          °C
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7.5"
      >
        <text x="80" y="63">
          CROSSFEED
        </text>
        <text x="80" y="133">
          FUEL PUMPS
        </text>
      </g>
      <path
        d="M50 105V76h22m16 0h22v29M69 86v-5h-5v-5m27 10v-5h5v-5"
        strokeWidth="1.6"
      />
      <circle cx="80" cy="76" r="8" strokeWidth="1.9" />
      <path d="m74.3 81.7 11.4-11.4" />
      {[
        [69, 101],
        [91, 101],
        [42, 120],
        [58, 120],
        [102, 120],
        [118, 120],
      ].map(([x, y]) => {
        return (
          <g key={x} transform={`translate(${x} ${y})`} strokeWidth="1.6">
            <rect x="-5.5" y="-15" width="11" height="5" rx=".8" />
            <path d="M-2.6-4.5a5.2 5.2 0 1 0 5.2 0m-5.2 4V-5a2.6 2.6 0 0 1 5.2 0v4.5a2.6 2.6 0 0 1-5.2 0Z" />
          </g>
        );
      })}
    </svg>
  );
};
