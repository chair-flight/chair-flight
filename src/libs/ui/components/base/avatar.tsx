import { cn } from "../../utils/cn";
import type { FC } from "react";

const INITIAL_COLORS = [
  "bg-sky-600",
  "bg-emerald-600",
  "bg-violet-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-teal-600",
  "bg-indigo-600",
  "bg-orange-600",
];

export const Avatar: FC<{
  username: string | null;
  src?: string | null;
  size?: "small" | "medium" | "large";
  className?: string;
}> = ({ username, src, size = "small", className }) => {
  const hash = [...(username ?? "")].reduce(
    (total, character) => total + (character.codePointAt(0) ?? 0),
    0,
  );
  const classes = cn(
    "inline-grid flex-none place-items-center overflow-hidden rounded-full",
    "font-bold text-white uppercase select-none",
    size === "small" && "size-7 text-xs",
    size === "medium" && "size-10 text-base",
    size === "large" && "size-16 text-2xl",
    username ? INITIAL_COLORS[hash % INITIAL_COLORS.length] : "bg-muted/40",
    className,
  );

  if (src) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        className={cn(classes, "object-cover")}
      />
    );
  }

  return (
    <span aria-hidden="true" className={classes}>
      {username?.[0] ?? "?"}
    </span>
  );
};
