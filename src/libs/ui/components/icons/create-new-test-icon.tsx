import { SvgIcon } from "./svg-icon";
import type { FC } from "react";
import type { IconProps } from "./svg-icon";

export const CreateNewTestIcon: FC<IconProps> = (props) => (
  <SvgIcon strokeWidth={2.25} {...props}>
    <g transform="scale(0.6667)">
      <path
        fill="currentColor"
        fillOpacity={0.2}
        d="M20.8 3.2c-.8-.8-2.2-.6-3.2.4L14.5 6.7 5 4.5 3.5 6l7.5 4-3.5 3.6-3-.4L3 14.7l4 2.3 2.3 4 1.5-1.5-.4-3 3.6-3.5 4 7.5 1.5-1.5-2.2-9.5 3.1-3.1c1-1 1.2-2.4.4-3.2z"
      />
    </g>
  </SvgIcon>
);
