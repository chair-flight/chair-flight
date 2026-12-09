import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const GridIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <rect x="2.25" y="2.25" width="4.5" height="4.5" rx="0.75" />
    <rect x="9.25" y="2.25" width="4.5" height="4.5" rx="0.75" />
    <rect x="2.25" y="9.25" width="4.5" height="4.5" rx="0.75" />
    <rect x="9.25" y="9.25" width="4.5" height="4.5" rx="0.75" />
  </SvgIcon>
);
