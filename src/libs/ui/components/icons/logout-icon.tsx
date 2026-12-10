import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const LogoutIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M6 13.33h-2a1.33 1.33 0 0 1 -1.33 -1.33v-8a1.33 1.33 0 0 1 1.33 -1.33h2M10.67 11.33l3.33 -3.33 -3.33 -3.33M14 8H6" />
  </SvgIcon>
);
