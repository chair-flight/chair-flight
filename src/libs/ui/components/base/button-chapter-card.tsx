import { cn } from "../../utils/cn";
import type { ComponentPropsWithRef, FC } from "react";

export const ButtonChapterCard: FC<
  Omit<ComponentPropsWithRef<"a">, "children"> & {
    icon: FC<{ className?: string }>;
    name: string;
    chapterId: string;
    numberOfQuestions: number;
    orientation: "left" | "right";
    size?: "compact";
  }
> = ({
  icon: Icon,
  name,
  chapterId,
  numberOfQuestions,
  orientation,
  size,
  className,
  ...anchorProps
}) => (
  <a
    {...anchorProps}
    className={cn(
      "group/card flex cursor-pointer items-center gap-1 overflow-hidden",
      "rounded-lg border border-rule bg-paper/80 pr-2 text-ink no-underline",
      "transition-colors hover:border-accent",
      orientation === "right" && "xl:flex-row-reverse xl:pr-0 xl:pl-2",
      className,
    )}
  >
    <Icon
      className={cn(
        "mx-1 block size-18 flex-none text-accent",
        size === "compact" ? "xl:size-[5.5cqw]" : "xl:size-[7.2cqw]",
        "transition-transform group-hover/card:scale-110",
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
          {chapterId}
        </span>
        <span>{name}</span>
      </span>
      <span className="text-xs text-muted xl:text-[length:max(0.6875rem,0.9cqw)]">
        {numberOfQuestions} {numberOfQuestions === 1 ? "question" : "questions"}
      </span>
    </span>
  </a>
);
