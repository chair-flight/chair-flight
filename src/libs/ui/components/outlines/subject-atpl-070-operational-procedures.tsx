import type { FC, SVGProps } from "react";

export const AtplOperationalProcedures: FC<SVGProps<SVGSVGElement>> = (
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
      <path d="M66 43H48a5 5 0 0 0-5 5v72a5 5 0 0 0 5 5h64a5 5 0 0 0 5-5V48a5 5 0 0 0-5-5H94" />
      <path d="M66 51v-13h9a5 5 0 0 1 10 0h9v13ZM75 44h10" />
      <path d="M61 51H50v67h60V51H99" strokeWidth="1.5" />
      {[59, 78, 97].map((y) => {
        return (
          <g key={y} transform={`translate(57 ${y})`}>
            <path d="M11 0H0v12h12V8M20 3h25M20 10h17" strokeWidth="1.6" />
            <path d="M3 5.5l3 3 8-9" strokeWidth="2.3" />
          </g>
        );
      })}
    </svg>
  );
};
