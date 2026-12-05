import { cn } from "../../utils/cn";
import type { FC, ReactNode } from "react";

export const PageContainer: FC<{
  type: "fixed-height" | "scroll";
  className?: string;
  children: ReactNode;
}> = ({ type, className, children }) => (
  <div
    data-page={type}
    className={cn(
      "relative isolate flex flex-col bg-canvas text-ink",
      type === "fixed-height" && "h-dvh overflow-hidden",
      type === "scroll" && "min-h-dvh",
      className,
    )}
  >
    {children}
  </div>
);
