import type { FC } from "react";

export const PageBackground3: FC<{ className?: string }> = ({ className }) => {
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
      {Array.from({ length: 20 }, (_, index) => (
        <path key={`d${index}`} d={`M${index * 102 - 800} 0l800 800`} />
      ))}
      {Array.from({ length: 20 }, (_, index) => (
        <path key={`u${index}`} d={`M${index * 102} 0l-800 800`} />
      ))}
      <g transform="rotate(-32 900 260)">
        <path d="M640 245h520v30H640Z" />
        <path d="M670 260h460" strokeDasharray="16 12" />
        <path d="M610 260h-40m620 0h40" strokeDasharray="3 9" />
      </g>
      <path d="M120 140 420 60 520 330 220 410Z" strokeDasharray="5 10" />
      <path d="m255 100 14-8-2 16Zm196 210-2-16 14 8Z" />
      <path d="M80 620 330 480 560 600 330 760Z" />
      <path d="M330 480v280M80 620h480" strokeDasharray="3 9" />
      <path d="m330 536 24 42h-48Z" />
      <path
        d="M-60 780C220 700 420 640 660 520S1020 360 1280 380"
        strokeDasharray="2 8"
      />
      <path d="m1000 390 20-14 4 24Z" />
      <circle cx="1060" cy="640" r="46" />
      <circle cx="1060" cy="640" r="92" strokeDasharray="3 9" />
      <path d="m1060 584 18 40h-36ZM970 730l180-180" strokeDasharray="3 9" />
    </svg>
  );
};
