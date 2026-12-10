import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const LoginIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M10 2.67h2a1.33 1.33 0 0 1 1.33 1.33v8a1.33 1.33 0 0 1 -1.33 1.33h-2M6.67 11.33l3.33 -3.33 -3.33 -3.33M10 8H2.67" />
  </SvgIcon>
);
