import { cn } from "../../utils/cn";
import { BackgroundPattern1 } from "../outlines/background-pattern-1";
import type { FC } from "react";

export const PageBackground: FC<{ className?: string }> = ({ className }) => (
  <BackgroundPattern1
    className={cn(
      "pointer-events-none fixed inset-x-0 -top-25 -z-1 w-full",
      "h-[calc(100svh+200px)]",
      "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
      "mask-[radial-gradient(ellipse_at_50%_48%,rgb(0_0_0/0.5)_13%,rgb(0_0_0/0.59)_30%,#000_58%)]",
      className,
    )}
  />
);
