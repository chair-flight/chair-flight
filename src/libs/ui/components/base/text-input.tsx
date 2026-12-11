import { cn } from "../../utils/cn";
import { CloseIcon } from "../icons/close-icon";
import type { ComponentProps, FC } from "react";

export const TextInput: FC<
  Omit<ComponentProps<"input">, "size"> & {
    label: string;
    size?: "small" | "medium";
    tags?: {
      id: string;
      label: string;
      className?: string;
    }[];
    onTagClick?: (id: string) => void;
    onTagCrossClick?: (id: string) => void;
  }
> = ({
  label,
  size = "small",
  tags = [],
  onTagClick,
  onTagCrossClick,
  ...props
}) => (
  <div
    className={cn(
      "flex min-w-0 flex-wrap items-center gap-1 rounded-md",
      size === "small" ? "min-h-8" : "min-h-10",
      "border border-rule-strong bg-paper px-1",
      "has-[input:focus-visible]:outline-2",
      "has-[input:focus-visible]:outline-accent",
    )}
  >
    {tags.map((tag) => (
      <span
        key={tag.id}
        className={cn(
          "flex h-6 items-center rounded-full border border-rule-strong",
          "bg-canvas text-xs text-ink",
          tag.className,
        )}
      >
        <button
          type="button"
          onClick={() => onTagClick?.(tag.id)}
          className="h-full cursor-pointer rounded-l-full pr-0.75 pl-2"
        >
          {tag.label}
        </button>
        <button
          type="button"
          aria-label={`Remove ${tag.label}`}
          onClick={() => onTagCrossClick?.(tag.id)}
          className={cn(
            "flex h-full cursor-pointer items-center rounded-r-full",
            "pr-2 pl-0.75",
          )}
        >
          <CloseIcon size={8} className="text-muted" />
        </button>
      </span>
    ))}
    <input
      aria-label={label}
      className={cn(
        "min-w-24 flex-1 border-0 bg-transparent",
        size === "small" ? "h-7 px-1 text-[13px]" : "h-9 px-3 text-sm",
        "text-ink placeholder:text-muted/50 focus-visible:outline-none",
        "autofill:inset-ring-1000 autofill:inset-ring-paper",
        "autofill:[-webkit-text-fill-color:var(--color-ink)]",
      )}
      {...props}
    />
  </div>
);
