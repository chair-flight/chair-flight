import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const ShieldIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M8 14s5.33 -2.67 5.33 -6.67v-4l-5.33 -2 -5.33 2v4c0 4 5.33 6.67 5.33 6.67z" />
  </SvgIcon>
);
