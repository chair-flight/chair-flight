import type { FC } from "react";

export const PageBackground4: FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      focusable="false"
      className={className}
    >
      {Array.from({ length: 15 }, (_, index) => (
        <path key={`v${index}`} d={`M${40 + index * 80} 0v800`} />
      ))}
      {Array.from({ length: 10 }, (_, index) => (
        <path key={`h${index}`} d={`M0 ${40 + index * 80}h1200`} />
      ))}
      <circle cx="100" cy="40" r="200" />
      <circle cx="100" cy="40" r="280" />
      <circle cx="100" cy="40" r="360" />
      <path d="M0 40h500M100 0v440" strokeDasharray="3 9" />
      <circle cx="1160" cy="820" r="240" />
      <circle cx="1160" cy="820" r="320" />
      <circle cx="1160" cy="820" r="400" />
      <path
        d="M-80 410C210 410 300 110 620 110S960 430 1280 430"
        strokeDasharray="5 10"
      />
      <path d="m610 110 10-10 10 10-10 10Z" />
    </svg>
  );
};
