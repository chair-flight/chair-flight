import type { FC, SVGProps } from "react";

export const AtplFlightPlanningAndMonitoring: FC<SVGProps<SVGSVGElement>> = (
  props,
) => {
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
      <rect x="38.5" y="38" width="83" height="84" rx="4" />
      <path
        d="M45 47h70v44H45zM45 100h70m-70 8h70m-70 7h70M65 91v24m29-24v24"
        strokeWidth="1.45"
      />
      <path
        d="M46 54q13 6 22 0t21-3m-43 29q9-4 18 2t20 3 20-1l10 2M91 66q10 10 23 9"
        strokeWidth="1.4"
      />
      <path
        d="M58.6 70.5l9.8-6M73.4 64.7l11.2 7.6m4.5-.4L103 59"
        strokeWidth="2.5"
      />
      <circle cx="56" cy="72" r="3" />
      <path
        d="M67 63l4-4 4 4-4 4ZM83 74l4-4 4 4-4 4ZM101 57l4-4 4 4-4 4Z"
        strokeWidth="1.7"
      />
      <path d="M51 96h8m12 0h11m18 0h9" strokeWidth="1.4" />
    </svg>
  );
};
