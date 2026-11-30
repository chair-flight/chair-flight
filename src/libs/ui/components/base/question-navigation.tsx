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
  onSelect: (index: number) => void;
}> = ({ items, currentIndex, onSelect }) => (
  <div
    className={cn(
      "grid grid-cols-[repeat(auto-fill,minmax(max(2rem,calc((100%-2.25rem)/10)),1fr))]",
      "content-start gap-1",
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
          "relative flex h-6 cursor-pointer overflow-hidden items-center justify-center",
          "rounded-sm border font-mono text-xs leading-none font-semibold tabular-nums",
          "hover:brightness-110",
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
              "absolute top-0 right-0 size-0 border-t-[10px] border-l-[10px]",
              "border-l-transparent border-t-amber-400",
            )}
          />
        )}
        {number ?? index + 1}
      </button>
    ))}
  </div>
);
