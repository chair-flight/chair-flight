import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const BlogPostIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M2 2h9v12H2zM5 5h3M5 8h3M5 11h3M11 5h3v7a2 2 0 0 1-2 2" />
  </SvgIcon>
);
