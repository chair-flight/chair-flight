import { cn } from "../../utils/cn";
import type { FC } from "react";

const SPEEDS = [
  { id: "accelerate", name: "Accelerate" },
  { id: "decelerate", name: "Decelerate" },
] as const;

const HEMISPHERES = [
  {
    id: "northern",
    name: "Northern",
    mnemonic: "ANDS",
    turns: ["North", "South"],
  },
  {
    id: "southern",
    name: "Southern",
    mnemonic: "REVERSE",
    turns: ["South", "North"],
  },
] as const;

export const VariantsDemoAndsButtons: FC<{
  hemisphere: "northern" | "southern";
  speed: "accelerate" | "decelerate";
  onSelect: (
    hemisphere: "northern" | "southern",
    speed: "accelerate" | "decelerate",
  ) => void;
  className?: string;
}> = ({ hemisphere, speed, onSelect, className }) => (
  <table
    className={cn(
      "w-full table-fixed border-separate border-spacing-1.5",
      "rounded-2xl border border-rule bg-paper text-center text-ink",
      className,
    )}
  >
    <caption className="sr-only">
      Apparent turn by hemisphere and change of speed
    </caption>
    <thead>
      <tr>
        <td />
        {SPEEDS.map((column) => (
          <th
            key={column.id}
            scope="col"
            className={cn(
              "py-2 text-base font-semibold",
              column.id !== speed && "text-muted",
            )}
          >
            {column.name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {HEMISPHERES.map((row) => (
        <tr key={row.id}>
          <th
            scope="row"
            className={cn(
              "px-2 text-left text-base font-semibold",
              row.id !== hemisphere && "text-muted",
            )}
          >
            {row.name}
            <span className="block font-mono text-xs">{row.mnemonic}</span>
          </th>
          {SPEEDS.map((column, index) => {
            const isActive = row.id === hemisphere && column.id === speed;
            return (
              <td key={column.id}>
                <button
                  type="button"
                  aria-label={`${row.name}, ${column.name}: ${row.turns[index]}`}
                  aria-pressed={isActive}
                  className={cn(
                    "w-full cursor-pointer rounded-xl border py-6",
                    "text-2xl font-bold transition-colors duration-500",
                    isActive
                      ? "border-brand bg-brand text-white"
                      : "border-transparent bg-canvas text-muted hover:border-accent",
                  )}
                  onClick={() => onSelect(row.id, column.id)}
                >
                  {row.turns[index]}
                </button>
              </td>
            );
          })}
        </tr>
      ))}
    </tbody>
  </table>
);
