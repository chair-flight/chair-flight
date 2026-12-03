import type { FC, SVGProps } from "react";

export const A320Electrical: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <rect
        x="14"
        y="47"
        width="132"
        height="66"
        rx="4"
        strokeWidth="1.8"
        fill="currentColor"
        fillOpacity="0.035"
      />
      <circle cx="20" cy="53" r="2" strokeWidth="0.8" />
      <path d="M19 54l2-2" strokeWidth="0.7" />
      <circle cx="20" cy="107" r="2" strokeWidth="0.8" />
      <path d="M19 108l2-2" strokeWidth="0.7" />
      <circle cx="140" cy="53" r="2" strokeWidth="0.8" />
      <path d="M139 54l2-2" strokeWidth="0.7" />
      <circle cx="140" cy="107" r="2" strokeWidth="0.8" />
      <path d="M139 108l2-2" strokeWidth="0.7" />
      <text
        x="80"
        y="59"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        ELEC
      </text>
      <rect x="29" y="68" width="36" height="16" rx="2" strokeWidth="1.5" />
      <text
        x="47"
        y="80"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        26.8 V
      </text>
      <text
        x="47"
        y="95"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        BAT 1
      </text>
      <rect x="38" y="98" width="18" height="8" rx="1" strokeWidth="1.5" />
      <rect x="95" y="68" width="36" height="16" rx="2" strokeWidth="1.5" />
      <text
        x="113"
        y="80"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="10"
      >
        27.9 V
      </text>
      <text
        x="113"
        y="95"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7"
      >
        BAT 2
      </text>
      <rect x="104" y="98" width="18" height="8" rx="1" strokeWidth="1.5" />
      <path d="M66 76h28m-14-4v8" strokeWidth="1" />
    </svg>
  );
};
