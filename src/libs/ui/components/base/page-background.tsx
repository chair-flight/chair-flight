import { cn } from "../../utils/cn";
import { BackgroundPattern1 } from "../outlines/background-pattern-1";
import type { FC } from "react";

export const PageBackground: FC = () => (
  <BackgroundPattern1
    className={cn(
      "pointer-events-none fixed inset-x-0 -inset-y-40 -z-1 w-full",
      "h-[calc(100%+20rem)]",
      "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
      "mask-[radial-gradient(ellipse_at_50%_48%,rgb(0_0_0/0.5)_13%,rgb(0_0_0/0.59)_30%,#000_58%)]",
    )}
  />
);
