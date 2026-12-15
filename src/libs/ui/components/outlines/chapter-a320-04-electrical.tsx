import type { FC, SVGProps } from "react";

export const A320Electrical: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="14" y="47" width="132" height="66" rx="4" />
      {[20, 140].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="53" r="1.65" />
            <circle cx={x} cy="107" r="1.65" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="9"
      >
        <text x="80" y="59">
          ELEC
        </text>
      </g>
      <path d="M28 56h32m40 0h32M68 73h24m-12-5v10" strokeWidth="1.55" />
      {["26.8 V", "27.9 V"].map((voltage, i) => {
        return (
          <g key={voltage} transform={`translate(${46 + 68 * i} 73)`}>
            <rect
              x="-22"
              y="-9"
              width="44"
              height="18"
              rx="2"
              strokeWidth="1.8"
            />
            <g
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
            >
              <text y="4.3" fontSize="12">
                {voltage}
              </text>
              <text y="18" fontSize="8">
                BAT {i + 1}
              </text>
            </g>
            <rect
              x="-11"
              y="22"
              width="22"
              height="11"
              rx="1.5"
              strokeWidth="1.7"
            />
            <path d="M-6 28H6" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
};
