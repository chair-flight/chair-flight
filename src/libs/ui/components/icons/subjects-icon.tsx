import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const SubjectsIcon: FC<IconProps> = (props) => (
  <SvgIcon strokeWidth={2.25} {...props}>
    <g transform="scale(0.6667)">
      <rect
        fill="currentColor"
        fillOpacity={0.2}
        x="3"
        y="4"
        width="5"
        height="16"
        rx="1"
      />
      <rect x="8" y="6" width="5" height="14" rx="1" />
      <path
        fill="currentColor"
        fillOpacity={0.2}
        d="M14.2 6.6l3.9-1 3.5 13.5-3.9 1z"
      />
      <path d="M3 8h5M3 16h5M8 10h5" />
    </g>
  </SvgIcon>
);
