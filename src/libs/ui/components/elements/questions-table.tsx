import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { Highlight } from "../base/highlight";
import { Markdown } from "../base/markdown";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";

const ANSWER_CENSOR = cn(
  "text-transparent line-through decoration-rule decoration-[0.8em]",
  "select-none **:bg-transparent! **:text-transparent!",
);

const TableSkeleton: FC = () => (
  <div
    role="status"
    aria-label="Loading Questions"
    className="flex flex-col gap-2 p-3"
  >
    {Array.from({ length: 8 }, (_, position) => (
      <div key={position} className="h-12 animate-pulse rounded bg-rule/60" />
    ))}
  </div>
);

export const QuestionsTable: FC<{
  items: {
    id: string;
    question: string;
    answer: string;
    numberOfVariants: number;
    link: LinkProps;
  }[];
  highlight?: string | string[];
  filterItems?: string[];
  loading?: boolean;
  showAnswers?: boolean;
}> = ({
  items,
  highlight,
  filterItems,
  loading = false,
  showAnswers = false,
}) => {
  const allowedIds = new Set(filterItems);
  const filteredItems = filterItems
    ? items.filter((item) => allowedIds.has(item.id))
    : items;

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col overflow-hidden rounded-lg border",
        "border-rule bg-paper",
      )}
    >
      {/* Drawn outside the scroll area so it stays put when the rows bounce. */}
      <div
        aria-hidden
        className={cn(
          "hidden flex-none grid-cols-[5.5rem_1fr_5.5rem] overflow-hidden md:grid",
          "border-b border-rule text-xs font-semibold text-muted",
          "[scrollbar-gutter:stable]",
        )}
      >
        <span className="px-3 py-2">ID</span>
        <span className="px-3 py-2">Question</span>
        <span className="px-3 py-2 text-right">Variants</span>
      </div>
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain",
          "[scrollbar-gutter:stable]",
        )}
      >
        <table className="w-full border-collapse text-left text-sm max-md:block md:table-fixed">
          <colgroup className="max-md:hidden">
            <col className="w-22" />
            <col />
            <col className="w-22" />
          </colgroup>
          <thead className="sr-only max-md:hidden">
            <tr>
              <th>ID</th>
              <th>Question</th>
              <th>Variants</th>
            </tr>
          </thead>
          {!loading && (
            <tbody className="max-md:block">
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className={cn(
                    "relative align-top hover:bg-accent/5",
                    "max-md:block max-md:border-b max-md:border-rule",
                    "max-md:last:border-b-0",
                    "has-[a:focus-visible]:bg-accent/5",
                  )}
                >
                  <td
                    className={cn(
                      "px-2 pt-2 font-mono text-xs md:border-b md:border-rule",
                      "md:px-3 md:py-2 max-md:flex max-md:items-baseline max-md:gap-2",
                      "font-semibold whitespace-nowrap text-accent",
                    )}
                  >
                    {/* The overlay makes the whole row this link's target. */}
                    <Link
                      {...item.link}
                      className="after:absolute after:inset-0 hover:underline"
                    >
                      <Highlight highlight={highlight}>{item.id}</Highlight>
                    </Link>
                    <span className="font-sans font-normal text-muted tabular-nums md:hidden">
                      ({item.numberOfVariants}{" "}
                      {item.numberOfVariants === 1 ? "variant" : "variants"})
                    </span>
                  </td>
                  <td className="px-2 py-2 max-md:block md:border-b md:border-rule md:px-3">
                    <Markdown highlight={highlight}>{item.question}</Markdown>
                    <div
                      className={cn(
                        "mt-1.5 flex items-baseline gap-1.5 text-[13px] text-accent",
                      )}
                    >
                      <span aria-hidden className="shrink-0">
                        ✅
                      </span>
                      <div
                        inert={!showAnswers}
                        className={cn("min-w-0", !showAnswers && ANSWER_CENSOR)}
                      >
                        <Markdown highlight={highlight}>{item.answer}</Markdown>
                      </div>
                    </div>
                  </td>
                  <td
                    className={cn(
                      "hidden border-b border-rule px-3 py-2 text-right text-xs",
                      "md:table-cell",
                      "text-muted tabular-nums",
                    )}
                  >
                    {item.numberOfVariants}
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {loading && <TableSkeleton />}
        {!loading && filteredItems.length === 0 && (
          <p className="m-0 p-6 text-center text-sm text-muted">
            No questions found
          </p>
        )}
      </div>
    </div>
  );
};
