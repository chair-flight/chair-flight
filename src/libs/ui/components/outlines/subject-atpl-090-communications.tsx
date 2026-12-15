import type { FC, SVGProps } from "react";

export const AtplCommunications: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M42 83V72a38 38 0 0 1 76 0v11M50 81v-9a30 30 0 0 1 60 0v9" />
      <path d="M59 40l4 7m38-7-4 7" strokeWidth="1.55" />
      {[-1, 1].map((side) => {
        return (
          <g key={side} transform={`translate(80 0) scale(${side} 1)`}>
            <path d="M31 79h4a10 10 0 0 1 10 10v10a10 10 0 0 1-10 10h-4Z" />
            <rect x="22" y="77" width="9" height="34" rx="3" />
            <path d="M37 88v11M31 85h4m-4 18h4" strokeWidth="1.45" />
          </g>
        );
      })}
      <path d="M111 109q-4 12-20 12" strokeWidth="2.4" />
      <rect x="73" y="117" width="18" height="8" rx="3" />
    </svg>
  );
};
