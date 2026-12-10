import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const SmileIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM5.5 9.5c1.25 1.75 3.75 1.75 5 0M5.75 6.25h.01M10.25 6.25h.01" />
  </SvgIcon>
);
