import type { FC, SVGProps } from "react";

export const B737FlightControls: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M73 107.5v16.8q7 1.8 14 0v-16.8" />
      <path d="M66.5 103.5 64.8 46q-.2-8.5 7-8.5h16.4q7 0 7 8.5l-1.7 57.5q-.1 4-4.3 4H70.8q-4.2 0-4.3-4Z" />
      <path
        d="M69 53h22l-1.3 49H70.3Zm3-10h16v6H72Zm4 0v2h8v-2"
        strokeWidth="1.6"
      />
      <path
        d="M74 58h12m-12 5h8m-8 7h12m-12 5h8m-8 7h12m-12 5h8m-8 7h12"
        strokeWidth="1.4"
      />
      {[-1, 1].map((side) => {
        return (
          <g key={side} transform={`translate(80 0) scale(${side} 1)`}>
            <path d="M13.5 103.5 33 105.3q11 1 16.4-10.2c5.2-11 7.5-23.9 7.8-36.5l1.2-18.2q.4-4.8-4.7-5.2l-8-.3q-5-.2-5.5 5.3L39 53.8q-.2 3.5 2.5 6l-1.4 5.1-5.1 1.3v4.7l5.8 1.5q4.7 1.1 3.6 7.4-2.7 16.3-9.2 15L14 89.7" />
            <path
              d="M53.8 58.5q-.4 19-7.5 33.2M44 39.5l10 .6-.7 12.3-10-.6Z"
              strokeWidth="1.5"
            />
          </g>
        );
      })}
      <path d="M31 40.3l.7 11.6m-5.5-5.4 10-.6" strokeWidth="1.45" />
      <circle cx="128.6" cy="46" r="2.8" strokeWidth="1.6" />
    </svg>
  );
};
