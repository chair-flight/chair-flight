import type { FC, SVGProps } from "react";

export const B737Electrical: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="32" y="23" width="96" height="115" rx="3" />
      {[38, 122].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="29" r="1.65" />
            <circle cx={x} cy="132" r="1.65" />
          </g>
        );
      })}

      <rect x="40" y="33" width="80" height="38" rx="2" strokeWidth="1.65" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        <text x="54" y="43">
          AMPS
        </text>
        <text x="80" y="43">
          CPS
        </text>
        <text x="106" y="43">
          AMPS
        </text>
        <text x="54" y="61">
          VOLTS
        </text>
        <text x="106" y="61">
          VOLTS
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        <text x="54" y="52">
          02
        </text>
        <text x="80" y="52">
          400
        </text>
        <text x="106" y="52">
          31
        </text>
        <text x="54" y="69">
          28
        </text>
        <text x="106" y="69">
          115
        </text>
      </g>
      <path d="M43 55h22m30 0h22M67 36v32m26-32v32" strokeWidth="1.3" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8"
      >
        <text x="55" y="81">
          DC
        </text>
        <text x="105" y="81">
          AC
        </text>
      </g>
      {[55, 105].map((x) => {
        return (
          <g key={x} transform={`translate(${x} 100)`}>
            <path
              d="M-14 8l-2 1m1-9h-3m4-8-2-1m9-4-1-2m15 2 1-2m6 7 2-1m-1 9h3m-4 8 2 1"
              strokeWidth="1.6"
            />
            <circle r="11" strokeWidth="1.8" />
            <rect
              x="-3.5"
              y="-11"
              width="7"
              height="22"
              rx="3"
              transform="rotate(39)"
              strokeWidth="1.65"
            />
            <path d="m6-7-2 2" strokeWidth="1.4" />
          </g>
        );
      })}
      <rect x="46" y="117" width="18" height="14" rx="2" strokeWidth="1.7" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        <text x="55" y="126">
          BAT
        </text>
      </g>
      {[91, 111].map((x) => {
        return (
          <path
            key={x}
            transform={`translate(${x} 125)`}
            d="M-3-5a6 6 0 1 0 6 0m-6 4v-5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0Z"
            strokeWidth="1.7"
          />
        );
      })}
    </svg>
  );
};
