import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const AccountIcon: FC<IconProps> = (props) => {
  return (
    <SvgIcon {...props}>
      <circle cx="8" cy="5.33" r="2.67" />
      <path d="M2.67 13.33a5.33 5.33 0 0 1 10.66 0" />
    </SvgIcon>
  );
};
