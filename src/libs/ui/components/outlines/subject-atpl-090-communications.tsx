import type { FC, SVGProps } from "react";

export const AtplCommunications: FC<SVGProps<SVGSVGElement>> = (props) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <g transform="translate(0 22)">
        <path
          d="M42 63V50a38 38 0 1 1 76 0v13m-8-2V50a30 30 0 1 0-60 0v11"
          strokeWidth="1.62"
        />
        <path
          d="M57 59H45a10 10 0 0 0-10 10v8a10 10 0 0 0 10 10h12Zm46 0h12a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10h-12Z"
          strokeWidth="1.63"
        />
        <path
          d="M50 60v26m60-26v26M40 68v10m80-10v10m-5 9c-5 12-15 12-27 12"
          strokeWidth="0.95"
        />
        <rect x="73" y="95" width="15" height="8" rx="3" strokeWidth="1.33" />
      </g>
    </svg>
  );
};
