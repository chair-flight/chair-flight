import { cn } from "../../utils/cn";
import { Markdown } from "./markdown";
import type { FC } from "react";

export const QuestionVariantCards: FC<{
  variants: {
    variant: number;
    question: string;
    answer: string;
  }[];
  selectedVariant: number;
  onVariantChange: (variant: number) => void;
}> = ({ variants, selectedVariant, onVariantChange }) => (
  <ul className="m-0 flex list-none flex-col gap-2 p-0">
    {variants.map((item) => {
      const selected = item.variant === selectedVariant;
      return (
        <li key={item.variant}>
          <button
            type="button"
            aria-pressed={selected}
            className={cn(
              "flex w-full cursor-pointer gap-3 rounded-md border bg-paper",
              "p-3 text-left text-sm",
              selected ? "border-accent" : "border-rule hover:border-accent",
            )}
            onClick={() => onVariantChange(item.variant)}
          >
            <span
              className={cn(
                "flex-none font-semibold",
                selected ? "text-accent" : "text-muted",
              )}
            >
              v{item.variant}
            </span>
            <span className="flex min-w-0 flex-col gap-2">
              <span
                className={cn(
                  "font-normal [&_*]:font-normal",
                  selected ? "text-ink" : "text-muted",
                )}
              >
                <Markdown>
                  {item.question.replace(/!\[[^\]]*\]\([^)]*\)/g, "")}
                </Markdown>
              </span>
              <span
                className={cn(
                  "font-normal",
                  selected ? "text-ink" : "text-muted/60",
                )}
              >
                {item.answer}
              </span>
            </span>
          </button>
        </li>
      );
    })}
  </ul>
);
