import type { FC, SVGProps } from "react";

export const B737FlightControls: FC<SVGProps<SVGSVGElement>> = (props) => {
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
      <g transform="translate(80 76) scale(.279)">
        <path d="m-24 109 1 64q20 6 46 0l1-64" strokeWidth="5" />
        <path
          d="m-50 96-69 9q-40 5-59-33c-19-39-29-86-27-134l-5-62q-2-19 15-23l29-1q18 2 19 18l5 51q2 13-9 22l6 19 17 4-1 14-17 5q-15 4-12 25 7 53 29 59l80-20m100 47 68 9q40 5 59-33c19-39 29-86 27-134l5-62q2-19-15-23l-29-1q-18 2-19 18l-5 51q-2 13 9 22l-6 19-17 4 1 14 17 5q15 4 12 25-7 53-29 59L50 49"
          strokeWidth="5.6"
          fill="currentColor"
          fillOpacity=".055"
        />
        <path
          d="M-48 99-55-110q1-23 21-28h68q20 5 21 28L48 99q-2 13-15 13h-66q-13 0-15-13Z"
          strokeWidth="5"
        />
        <path d="M-38-85h76l-5 182h-66ZM-29-122h58v20h-58Z" strokeWidth="3.3" />
        <path
          d="M-20-122v9h40v-9m-45 47h48m-48 16h36m-36 26h46m-46 16h37m-37 27h45m-45 16h34m-34 25h42"
          strokeWidth="2.8"
        />
        <path
          d="M-198-132h37l4 44-37 3Zm19 2 3 42m-20-22 37-3M161-132h34l-2 35-33 4Z"
          strokeWidth="3.6"
        />
        <path d="M-194-65q1 65 26 119m363-119q-1 65-26 119" strokeWidth="2.8" />
      </g>
    </svg>
  );
};
