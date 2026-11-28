import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const LearningObjectiveIcon: FC<IconProps> = (props) => (
  <SvgIcon {...props}>
    <circle cx="8" cy="8" r="6" />
    <circle cx="8" cy="8" r="3" />
    <path d="m8 8 5-5M10 3h3v3" />
  </SvgIcon>
);
