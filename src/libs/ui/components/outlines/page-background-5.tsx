import type { FC } from "react";

export const PageBackground5: FC<{ className?: string }> = ({ className }) => {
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
      {Array.from({ length: 16 }, (_, index) => (
        <path key={`v${index}`} d={`M${index * 80} 0v800`} />
      ))}
      {Array.from({ length: 11 }, (_, index) => (
        <path key={`h${index}`} d={`M0 ${index * 80}h1200`} />
      ))}
      <circle cx="1100" cy="80" r="180" />
      <circle cx="1100" cy="80" r="260" />
      <circle cx="1100" cy="80" r="340" />
      <path d="M720 80h480M1100 0v460" strokeDasharray="3 9" />
      <circle cx="100" cy="800" r="220" />
      <circle cx="100" cy="800" r="300" />
      <circle cx="100" cy="800" r="380" />
      <path
        d="M-80 640C220 640 220 180 620 180S980 420 1280 200"
        strokeDasharray="5 10"
      />
      <path d="m610 180 10-10 10 10-10 10Z" />
    </svg>
  );
};
