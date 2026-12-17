import { useLayoutEffect, useRef } from "react";
import { cn } from "../../utils/cn";
import type { FC } from "react";

export type QuestionNavigationItem = {
  id: string;
  number?: number;
  status: "unanswered" | "answered" | "correct" | "wrong";
  flagged?: boolean;
};

export const QuestionNavigation: FC<{
  items: QuestionNavigationItem[];
  currentIndex: number;
  review?: boolean;
  onSelect: (index: number) => void;
}> = ({ items, currentIndex, onSelect, review = false }) => {
  const grid = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = grid.current;
    if (!review || !node || node.scrollHeight <= node.clientHeight) return;
    node.children[currentIndex]?.scrollIntoView({ block: "nearest" });
  }, [review, currentIndex]);

  return (
    <div
      ref={grid}
      className={cn(
        "grid grid-cols-[repeat(auto-fill,minmax(max(2rem,calc((100%-2.25rem)/10)),1fr))]",
        "content-start gap-1",
        review && "lg:-m-0.5 lg:overflow-y-auto lg:overscroll-contain lg:p-0.5",
      )}
    >
      {items.map(({ id, number, status, flagged }, index) => (
        <button
          key={id}
          type="button"
          tabIndex={-1}
          aria-label={`Question ${number ?? index + 1}, ${status}${flagged ? ", flagged" : ""}`}
          aria-current={index === currentIndex}
          className={cn(
            "relative flex cursor-pointer overflow-hidden items-center justify-center",
            "border font-mono text-xs leading-none font-semibold tabular-nums",
            "hover:brightness-110",
            review ? "h-8 scroll-m-0.5 rounded-md" : "h-6 rounded-sm",
            status === "unanswered" &&
              cn(
                "border-rule bg-paper",
                index === currentIndex ? "text-ink" : "text-muted",
              ),
            status === "answered" && "border-accent bg-accent text-white",
            status === "correct" && "border-success bg-success text-white",
            status === "wrong" && "border-danger bg-danger text-white",
            index === currentIndex && "outline-2 -outline-offset-3",
            index === currentIndex &&
              (status === "unanswered" ? "outline-ink" : "outline-white"),
          )}
          onClick={() => onSelect(index)}
        >
          {flagged && (
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-0 right-0 size-0 border-t-10 border-l-10",
                "border-l-transparent border-t-amber-400",
              )}
            />
          )}
          {number ?? index + 1}
        </button>
      ))}
    </div>
  );
};
