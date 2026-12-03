import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const MyTestsIcon: FC<IconProps> = (props) => (
  <SvgIcon strokeWidth={2.25} {...props}>
    <g transform="scale(0.6667)">
      <rect x="5" y="4.5" width="14" height="17" rx="2" />
      <rect
        fill="currentColor"
        fillOpacity={0.2}
        x="9"
        y="2.5"
        width="6"
        height="4"
        rx="1"
      />
      <path d="M8 11.5l1.2 1.2 2-2.4M13.5 11.5H16" />
      <path d="M8 17l1.2 1.2 2-2.4M13.5 17H16" />
    </g>
  </SvgIcon>
);
