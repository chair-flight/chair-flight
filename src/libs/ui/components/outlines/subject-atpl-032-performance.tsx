import type { FC, SVGProps } from "react";

export const AtplPerformance: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <path d="M26 42v76h108M22.5 47l3.5-5 3.5 5M129 114.5l5 3.5-5 3.5" />
      <path
        d="M23 58h6M23 73h6M23 88h6M23 103h6M43 118v3m17-3v3m17-3v3m17-3v3m17-3v3"
        strokeWidth="1.5"
      />
      <path d="M32 109C60 108 70 83 87 69M93 63.5Q98 60 102 59L129 48" />
      <path d="M32 113C75 111 80 86 110 78l19-5" strokeWidth="1.6" />
      <path d="M29 66H85M90 71v44" strokeDasharray="3 4" strokeWidth="1.5" />
      <circle cx="90" cy="66" r="4" />
    </svg>
  );
};
