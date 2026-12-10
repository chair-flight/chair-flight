import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const CommentIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M2.67 3.33a1.33 1.33 0 0 1 1.33 -1.33h8a1.33 1.33 0 0 1 1.33 1.33v6a1.33 1.33 0 0 1 -1.33 1.33h-4.67l-3.33 2.67v-2.67a1.33 1.33 0 0 1 -1.33 -1.33z" />
  </SvgIcon>
);
