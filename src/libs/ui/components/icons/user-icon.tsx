import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const UserIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <circle cx="8" cy="5.33" r="2.67" />
    <path d="M3.33 14a4.67 4.67 0 0 1 9.33 0" />
  </SvgIcon>
);
