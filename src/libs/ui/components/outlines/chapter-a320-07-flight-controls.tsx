import type { FC, SVGProps } from "react";

export const A320FlightControls: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M68 105q-16 2-27 13v5q40 15 77-1l-4-7q-14-10-28-10" />
      <path
        d="M42 118q39 13 73-2M53 116q5-5 16-6m17 0q11 1 18 6M66 116q11-5 25-1"
        strokeWidth="1.6"
      />
      <path d="M68 106l3-14q-1-13-7-26-4-9-1-17l6-14q2-6 9-6l11 2q6 1 7 6l1 12-7 7-4 15 3 21-4 15q-7 5-17-1Z" />
      <path
        d="M69 38l7-4 11 3 2 9-10 6-11-3ZM65 57q9-2 15 2m-13 5q6-2 11 1m-8 6q5-1 8 1m-5 6q5-1 8 1M71 93l15-3M75 96l1 9M91 56l6-5 1 6-7 7"
        strokeWidth="1.6"
      />
      <circle cx="78" cy="42" r="4" strokeWidth="1.7" />
      <path d="M96 40l3 1v6l-2 1" />
    </svg>
  );
};
