import type { FC, SVGProps } from "react";

export const A320Doors: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M55 25q23-4 48 0 5 1 6 7l3 91q0 7-7 9-23 4-50 0-6-1-6-9l2-89q0-7 4-9Z" />
      <path
        d="M56 44v-8q0-5 4-5 21-4 40 0 4 1 4 5l3 85q0 5-5 6-21 3-44 0-4-1-4-6v-5M55 105l1-49"
        strokeWidth="1.6"
      />
      <path
        d="M51 45h7v10h-7m-2 51h8v10h-8M60 78h17v8H60Z"
        strokeWidth="1.85"
      />
      <circle cx="86" cy="62" r="8" />
      <circle cx="86" cy="62" r="4.3" strokeWidth="1.4" />
      <path
        d="M64 82h9m11 1h16m-34-12V49l-4 5m4-5 4 5M78 40h16M66 110h28M66 116h28"
        strokeWidth="1.5"
      />
      <path d="M63 93v6h6m29-6v6h-6" strokeWidth="1.65" />
    </svg>
  );
};
