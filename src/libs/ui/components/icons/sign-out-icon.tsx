import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const SignOutIcon: FC<IconProps> = (props) => {
  return (
    <SvgIcon {...props}>
      <path d="M6 2.67H2.67v10.66H6" />
      <path d="M10.67 5.33 13.33 8l-2.66 2.67" />
      <path d="M13.33 8H6" />
    </SvgIcon>
  );
};
