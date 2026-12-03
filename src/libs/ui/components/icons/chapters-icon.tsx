import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const ChaptersIcon: FC<IconProps> = (props) => (
  <SvgIcon strokeWidth={2.25} {...props}>
    <g transform="scale(0.6667)">
      <rect x="4" y="3" width="13" height="18" rx="1.5" />
      <path fill="currentColor" fillOpacity={0.2} d="M17 5h3v4h-3z" />
      <path d="M17 10h3v4h-3" />
      <path fill="currentColor" fillOpacity={0.2} d="M17 15h3v4h-3z" />
      <path d="M7.5 3v18M10 8h4M10 11h4" />
    </g>
  </SvgIcon>
);
