import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const ExpandIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M4 6l4-3.5 4 3.5M4 10l4 3.5 4-3.5" />
  </SvgIcon>
);
