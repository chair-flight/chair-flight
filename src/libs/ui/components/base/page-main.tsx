import { cn } from "../../utils/cn";
import type { FC, ReactNode } from "react";

export const PageMain: FC<{
  className?: string;
  children: ReactNode;
}> = ({ className, children }) => (
  <main
    data-scroll-reset
    className={cn(
      "page-fixed:flex page-fixed:min-h-0 page-fixed:flex-1",
      "page-fixed:flex-col page-fixed:overflow-y-auto",
      "page-fixed:overscroll-contain",
      "page-scroll:mx-auto page-scroll:flex page-scroll:w-full",
      "page-scroll:max-w-3xl page-scroll:flex-1 page-scroll:flex-col",
      "page-scroll:gap-6 page-scroll:p-2 sm:page-scroll:py-16",
      className,
    )}
  >
    {children}
  </main>
);
