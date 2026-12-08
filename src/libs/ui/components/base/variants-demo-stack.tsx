import { useState } from "react";
import { cn } from "../../utils/cn";
import type { FC } from "react";

const TILTS = [0, 3, -3.5, 5, -5.5];

const highlightMarked = (text: string) =>
  text
    .split(/\*\*(.+?)\*\*/)
    .map((part, position, parts) => ({
      part,
      isBold: position % 2 === 1,
      start: parts.slice(0, position).join("").length,
    }))
    .map(({ part, isBold, start }) =>
      !isBold ? (
        part
      ) : (
        <mark
          key={start}
          className="rounded-sm bg-accent-soft px-0.5 font-bold text-accent"
        >
          {part}
        </mark>
      ),
    );

export const VariantsDemoStack: FC<{
  title: string;
  variants: {
    question: string;
    answer: string;
  }[];
  activeIndex: number;
  onSelect: (index: number) => void;
  className?: string;
}> = ({ title, variants, activeIndex, onSelect, className }) => {
  const [shownIndex, setShownIndex] = useState(activeIndex);
  const [leavingIndex, setLeavingIndex] = useState<number>();

  const selectNext = () => {
    onSelect((activeIndex + 1) % variants.length);
  };

  const clearLeavingIndex = () => {
    setLeavingIndex(undefined);
  };

  if (shownIndex !== activeIndex) {
    setShownIndex(activeIndex);
    setLeavingIndex(shownIndex);
  }

  return (
    <div className={cn("flex w-full flex-col items-center gap-8", className)}>
      <button
        type="button"
        title="Show the next variant"
        className={cn(
          "group grid w-full max-w-md cursor-pointer border-0",
          "bg-transparent p-0 px-3 text-left [perspective:1200px]",
        )}
        onClick={selectNext}
      >
        {variants.map((variant, position) => {
          const count = variants.length;
          const depth = (position - activeIndex + count) % count;
          return (
            <span
              key={variant.question}
              aria-hidden={depth !== 0}
              className={cn(
                "flex min-h-64 flex-col justify-between gap-4",
                "rounded-2xl border border-rule bg-paper p-4",
                "text-ink shadow-sm [grid-area:1/1]",
                "transition-transform duration-500",
                "md:min-h-80 md:gap-6 md:p-6",
                depth === 0 && "group-hover:-translate-y-1",
                position === leavingIndex &&
                  "animate-deck-flip motion-reduce:animate-none",
              )}
              onAnimationEnd={clearLeavingIndex}
              style={{
                zIndex: count - depth,
                rotate: `${TILTS[depth % TILTS.length]}deg`,
              }}
            >
              <span className="font-mono text-sm text-muted">
                {title} · Variant {position + 1} of {count}
              </span>
              <span className="text-base leading-snug font-semibold md:text-xl">
                {highlightMarked(variant.question)}
              </span>
              <span
                className={cn(
                  "border-t border-rule pt-3 text-sm",
                  "md:pt-4 md:text-base",
                )}
              >
                {highlightMarked(variant.answer)}
              </span>
            </span>
          );
        })}
      </button>
      <div className="flex gap-2 max-md:hidden">
        {variants.map((variant, position) => (
          <button
            key={variant.question}
            type="button"
            aria-label={`Variant ${position + 1}`}
            aria-pressed={position === activeIndex}
            className={cn(
              "size-10 cursor-pointer rounded-full border",
              "font-mono text-sm font-bold",
              position === activeIndex
                ? "border-brand bg-brand text-white"
                : "border-rule bg-paper text-ink hover:border-accent",
            )}
            onClick={() => onSelect(position)}
          >
            {position + 1}
          </button>
        ))}
      </div>
    </div>
  );
};
