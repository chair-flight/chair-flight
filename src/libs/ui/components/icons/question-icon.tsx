import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const QuestionIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <path d="M3 2h10v12H3z" />
    <path d="M5 5h6M5 8h3M5 11h5" />
    <path d="m10 7 1 1 2-2" />
  </SvgIcon>
);
