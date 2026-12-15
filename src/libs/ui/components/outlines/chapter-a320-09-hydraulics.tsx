import type { FC, SVGProps } from "react";

export const A320Hydraulics: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        <text x="80" y="42">
          HYD
        </text>
      </g>
      <path d="M22 39h40m36 0h40" strokeWidth="1.6" />

      {["GREEN", "BLUE", "YELLOW"].map((name, i) => {
        return (
          <g key={name} transform={`translate(${36 + 44 * i} 74)`}>
            <g
              textAnchor="middle"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              stroke="none"
              fill="currentColor"
            >
              <text fontSize="7.5" y="-15">
                {name}
              </text>
              <text fontSize="11" y="4">
                3000
              </text>
            </g>
            <rect
              x="-15"
              y="-9"
              width="30"
              height="18"
              rx="2"
              strokeWidth="1.85"
            />
            <path d="M0 9v6M0 31v9m-9 0H9m-16 4H7m-11 4h8" strokeWidth="1.75" />
            <circle cy="23" r="8" strokeWidth="1.7" />
            <path d="M-4 26l4-7 4 7Z" strokeWidth="1.45" />
          </g>
        );
      })}
    </svg>
  );
};
