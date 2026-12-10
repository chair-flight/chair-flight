import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const CollapseIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M4 2.5l4 3.5 4-3.5M4 13.5l4-3.5 4 3.5" />
  </SvgIcon>
);
