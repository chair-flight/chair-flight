import type { FC, SVGProps } from "react";

export const AtplRadioNavigation: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <circle cx="80" cy="80" r="42" />
      {[...Array(36).keys()].map((i) => {
        return (
          <path
            key={i}
            transform={`rotate(${10 * i} 80 80)`}
            d={i % 3 ? "M80 38v3" : "M80 38v7"}
            strokeWidth={i % 3 ? 1.35 : 2}
          />
        );
      })}
      <path d="M80 68l10 6v12l-10 6-10-6V74Z" />
      <circle cx="80" cy="80" r="3.4" />
      <path d="M70 77l-29-8M90 74l25-16 12-1M89 87l21 22" strokeWidth="1.6" />
      <path d="M125 54l8 3-8 4Z" />
      <path d="M64 83q1 8 9 12M58 84q2 12 12 17" strokeWidth="1.65" />
    </svg>
  );
};
