import { cn } from "../../utils/cn";
import type { ComponentPropsWithRef, FC } from "react";

export const CardForContentNavigation: FC<
  Omit<ComponentPropsWithRef<"a">, "children" | "id" | "title"> & {
    id: string;
    title: string;
    label: string;
    icon: FC<{ className?: string }>;
    orientation: "left" | "right";
    size?: "compact";
  }
> = ({
  id,
  title,
  label,
  icon: Icon,
  orientation,
  size,
  className,
  ...anchorProps
}) => (
  <a
    {...anchorProps}
    className={cn(
      "flex cursor-pointer items-center gap-1 overflow-hidden",
      "rounded-lg border border-rule bg-paper/80 pr-2 text-ink no-underline",
      "transition-colors hover:border-accent",
      orientation === "right" && "xl:flex-row-reverse xl:pr-0 xl:pl-2",
      className,
    )}
  >
    <Icon
      className={cn(
        "mx-1 block size-18 flex-none scale-110 text-accent",
        size === "compact" ? "xl:size-[5.5cqw]" : "xl:size-[7.2cqw]",
      )}
    />
    <span
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1",
        orientation === "left" && "xl:items-end xl:text-right",
      )}
    >
      <span
        className={cn(
          "flex gap-[0.3em] text-sm leading-tight font-semibold",
          "xl:text-[length:max(0.6875rem,1cqw)] xl:whitespace-nowrap",
        )}
      >
        <span
          className={cn(
            "font-mono text-accent",
            orientation === "left" && "xl:order-last",
          )}
        >
          {id}
        </span>
        <span>{title}</span>
      </span>
      <span className="text-xs text-muted xl:text-[length:max(0.6875rem,0.9cqw)]">
        {label}
      </span>
    </span>
  </a>
);
