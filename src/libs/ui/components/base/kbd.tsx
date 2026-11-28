import { cn } from "../../utils/cn";
import type { FC, ReactNode } from "react";

export const Kbd: FC<{ children: ReactNode }> = ({ children }) => (
  <kbd
    className={cn(
      "inline-flex min-w-5 items-center justify-center rounded border",
      "border-rule-strong bg-canvas px-1 py-0.5 font-mono text-[11px]",
      "leading-none text-ink",
    )}
  >
    {children}
  </kbd>
);
