import type { FC, SVGProps } from "react";

export const B737Hydraulics: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="19" y="46" width="122" height="69" rx="2" />
      {[25, 135].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="52" r="1.65" />
            <circle cx={x} cy="109" r="1.65" />
          </g>
        );
      })}

      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="8.5"
      >
        <text x="80" y="57">
          HYD PUMPS
        </text>
      </g>
      <path d="M33 54h17m60 0h17" strokeWidth="1.5" />
      {["ENG 1", "ELEC 2", "ELEC 1", "ENG 2"].map((pump, index) => {
        return (
          <g key={pump} transform={`translate(${38 + index * 28} 0)`}>
            {pump.startsWith("ELEC") && (
              <rect
                x="-10"
                y="62"
                width="20"
                height="7.5"
                rx="1"
                strokeWidth="1.6"
              />
            )}
            <rect
              x="-10"
              y="73"
              width="20"
              height="7.5"
              rx="1"
              strokeWidth="1.6"
            />
            <text
              y="90"
              fontSize="7.5"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="bold"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
            >
              {pump}
            </text>
            <path
              d="M-3.2 98a6.2 6.2 0 1 0 6.4 0m-6.4 5v-6a3.2 3.2 0 1 1 6.4 0v6a3.2 3.2 0 0 1-6.4 0Z"
              strokeWidth="1.8"
            />
          </g>
        );
      })}
    </svg>
  );
};
