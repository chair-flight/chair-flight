import type { FC, SVGProps } from "react";

export const B737AirplaneGeneral: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path
        d="M78.6 85.6 79.4 56q.6-2 1.2 0l.8 29.6M80 85.5c-5.3 0-7.7 3.9-7.7 9 0 4.7 2.8 7.7 7.7 7.7s7.7-3 7.7-7.7c0-5.1-2.4-9-7.7-9Z"
        strokeWidth="1.7"
      />
      {[-1, 1].map((side) => {
        return (
          <g
            key={side}
            transform={`translate(80 0) scale(${side} 1)`}
            strokeWidth="1.65"
          >
            <path
              d="m4.5 86.8 23.8-3.9q2-.3.9 1.2L6.8 89.7"
              strokeWidth="1.35"
            />
            <path d="m7.7 94.2 56.9-5.7q3.6-.4 4.7-3L72 80l-1.6 7.4q-.6 2.8-4.1 3.3L24 96M14 97.4l-6.7 1.8" />
            <path d="M13.5 100.5c0-3.9 2.7-6.9 6.4-6.9s6.3 3 6.3 6.9q0 3.7-6.3 3.7t-6.4-3.7Z" />
            <path
              d="M16 100.4a3.9 3.9 0 0 1 7.8 0q0 1.6-3.9 1.6t-3.9-1.6Z"
              strokeWidth="1.15"
            />
            <path
              d="m.6 89.6 3.8.6 1.3 2-5.1-.6Z"
              stroke="none"
              fill="currentColor"
            />
            <path d="M11 98.6v5.1M1.1 102.2v3.3" strokeWidth="1.45" />
            <path d="M9.7 102.6v2.7m2.5-2.7v2.7" strokeWidth="1.95" />
          </g>
        );
      })}
    </svg>
  );
};
