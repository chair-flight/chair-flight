import { cn } from "../../utils/cn";
import { CloseIcon } from "../icons/close-icon";
import type { ComponentProps, FC } from "react";

export const TextInput: FC<
  ComponentProps<"input"> & {
    label: string;
    tags?: {
      id: string;
      label: string;
      className?: string;
    }[];
    onTagClick?: (id: string) => void;
    onTagCrossClick?: (id: string) => void;
  }
> = ({ label, tags = [], onTagClick, onTagCrossClick, ...props }) => (
  <div
    className={cn(
      "flex min-h-8 min-w-0 flex-wrap items-center gap-1 rounded-md",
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
        "h-7 min-w-24 flex-1 border-0 bg-transparent px-1 text-[13px]",
        "text-ink placeholder:text-muted/50 focus-visible:outline-none",
      )}
      {...props}
    />
  </div>
);
