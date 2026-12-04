import { useState } from "react";
import { formatIsoDateAsDate } from "../../../base/format-values";
import { cn } from "../../utils/cn";
import type { FC } from "react";

const COLORS = [
  { fill: "bg-accent", stroke: "stroke-accent" },
  {
    fill: "bg-[light-dark(#c4660c,#c9781c)]",
    stroke: "stroke-[light-dark(#c4660c,#c9781c)]",
  },
  {
    fill: "bg-[light-dark(#0f8a6a,#1f9e7c)]",
    stroke: "stroke-[light-dark(#0f8a6a,#1f9e7c)]",
  },
  {
    fill: "bg-[light-dark(#8a4fbf,#a674d6)]",
    stroke: "stroke-[light-dark(#8a4fbf,#a674d6)]",
  },
];

export const AnalyticsTimeChart: FC<{
  dates: string[];
  series: {
    label: string;
    values: number[];
  }[];
}> = ({ dates, series }) => {
  const [activeDate, setActiveDate] = useState<string | null>(null);

  const activeIndex = dates.indexOf(activeDate ?? "");
  const highest = Math.max(0, ...series.flatMap((line) => line.values));
  const top = Math.max(2, highest + (highest % 2));
  const firstDate = dates[0];
  const lastDate = dates.at(-1);

  return (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 text-sm",
        )}
      >
        <span className="text-muted">
          {activeDate
            ? formatIsoDateAsDate(activeDate)
            : `Last ${dates.length} days`}
        </span>
        <span className="flex flex-wrap gap-4">
          {series.map((line, lineIndex) => (
            <span key={line.label} className="flex items-center gap-2">
              <span
                className={cn("size-3 rounded-sm", COLORS[lineIndex]?.fill)}
              />
              {line.label}
              <strong className="tabular-nums">
                {activeIndex >= 0
                  ? (line.values[activeIndex] ?? 0)
                  : line.values.reduce((total, value) => total + value, 0)}
              </strong>
            </span>
          ))}
        </span>
      </figcaption>
      <div className="flex gap-2">
        <div
          className={cn(
            "flex h-64 flex-col justify-between text-right text-xs",
            "leading-none text-muted tabular-nums",
          )}
        >
          <span>{top}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <div className="relative h-64 min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 border-t border-rule" />
          {highest > 0 && (
            <div className="absolute inset-x-0 top-1/2 border-t border-rule" />
          )}
          {highest > 0 && (
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {series.map((line, lineIndex) => (
                <polyline
                  key={line.label}
                  points={line.values
                    .map((value, index) => {
                      const x = ((index + 0.5) / dates.length) * 100;
                      const y = 100 - (value / top) * 100;
                      return `${x},${y}`;
                    })
                    .join(" ")}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className={COLORS[lineIndex]?.stroke}
                />
              ))}
            </svg>
          )}
          <div
            className={cn(
              "relative flex h-full items-stretch border-b border-rule-strong",
            )}
          >
            {dates.map((date, index) => (
              <button
                key={date}
                type="button"
                aria-label={`${formatIsoDateAsDate(date)}: ${series.map((line) => `${line.values[index] ?? 0} ${line.label.toLowerCase()}`).join(", ")}`}
                onPointerEnter={() => setActiveDate(date)}
                onPointerLeave={() => setActiveDate(null)}
                onFocus={() => setActiveDate(date)}
                onBlur={() => setActiveDate(null)}
                className={cn(
                  "relative min-w-0 flex-1 cursor-default border-0",
                  "bg-transparent p-0 hover:bg-accent-soft/60",
                  "focus-visible:bg-accent-soft/60",
                )}
              >
                {date === activeDate &&
                  series.map((line, lineIndex) => (
                    <span
                      key={line.label}
                      style={{
                        bottom: `${((line.values[index] ?? 0) / top) * 100}%`,
                      }}
                      className={cn(
                        "absolute left-1/2 size-2 -translate-x-1/2",
                        "translate-y-1/2 rounded-full ring-2 ring-paper",
                        COLORS[lineIndex]?.fill,
                      )}
                    />
                  ))}
              </button>
            ))}
          </div>
          {highest === 0 && (
            <p
              className={cn(
                "pointer-events-none absolute inset-0 m-0 flex items-center",
                "justify-center text-sm text-muted",
              )}
            >
              No data yet.
            </p>
          )}
        </div>
      </div>
      {firstDate && lastDate && (
        <div className="flex justify-between text-xs text-muted">
          <span>{formatIsoDateAsDate(firstDate)}</span>
          <span>{formatIsoDateAsDate(lastDate)}</span>
        </div>
      )}
    </figure>
  );
};
