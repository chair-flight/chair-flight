import type { FC, SVGProps } from "react";

export const A320Apu: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect x="55" y="25" width="50" height="110" rx="4" />
      {[61, 99].map((x) => {
        return (
          <g key={x} strokeWidth="1.25">
            <circle cx={x} cy="31" r="1.65" />
            <circle cx={x} cy="129" r="1.65" />
          </g>
        );
      })}
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="11"
      >
        <text x="80" y="39">
          APU
        </text>
      </g>
      <path d="M62 44h36M62 86h36" strokeWidth="1.4" />
      {["MASTER SW", "START"].map((control, i) => {
        return (
          <g key={control} transform={`translate(80 ${58 + i * 42})`}>
            <rect x="-13" width="26" height="23" rx="1.8" strokeWidth="1.85" />
            <path d="M-13 11.5h26" strokeWidth="1.45" />
            <g
              textAnchor="middle"
              fontSize="7"
              fontFamily="Arial, sans-serif"
              fontWeight="bold"
              stroke="none"
              fill="currentColor"
            >
              <text y="-4">{control}</text>
              <text y="8.5">{i === 0 ? "FAULT" : "AVAIL"}</text>
              <text y="20">ON</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};
