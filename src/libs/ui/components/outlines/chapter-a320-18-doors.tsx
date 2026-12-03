import type { FC, SVGProps } from "react";

export const A320Doors: FC<SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path
        d="M55 25q23-4 48 0 5 1 6 7l3 91q0 7-7 9-23 4-50 0-6-1-6-9l2-89q0-7 4-9Z"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.04"
      />
      <path
        d="M57 30q23-4 44 0 4 1 4 5l3 87q0 5-5 6-24 3-46 0-4-1-4-5l2-87q0-4 2-6Z"
        strokeWidth="0.9"
      />
      <circle cx="86" cy="65" r="6" strokeWidth="1.3" />
      <circle cx="86" cy="65" r="4.3" strokeWidth="0.85" />
      <rect x="57" y="76" width="15" height="7" rx="2" strokeWidth="1.5" />
      <path d="M59 79h10m23 13h8m-31-35V46m-2 3 2-3 2 3" strokeWidth="1" />
      <rect x="52" y="45" width="4" height="8" rx="1" strokeWidth="1.5" />
      <rect x="51" y="108" width="4" height="8" rx="1" strokeWidth="1.5" />
    </svg>
  );
};
