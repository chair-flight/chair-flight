import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";

export const CardWithOutline: FC<{
  kind: string;
  title: string;
  detail: string;
  outline: FC<{ className?: string }>;
  link: LinkProps;
}> = ({ kind, title, detail, outline: Outline, link }) => {
  return (
    <Link
      {...link}
      className={cn(
        "group relative isolate flex h-40 flex-col overflow-hidden md:h-64",
        "rounded-xl border border-accent/40 p-5 text-ink shadow-md md:p-6",
        "bg-paper no-underline transition hover:border-accent hover:shadow-xl",
        "motion-safe:hover:-translate-y-1",
      )}
    >
      <span className="text-xs font-semibold tracking-widest text-accent">
        {kind.toUpperCase()}
      </span>
      <span className="mt-1 text-2xl font-semibold tracking-tight">
        {title}
      </span>
      <Outline
        className={cn(
          "pointer-events-none absolute -z-1 text-accent opacity-85",
          "transition-opacity group-hover:opacity-100",
          "**:stroke-[0.75px] **:[vector-effect:non-scaling-stroke]",
          "right-4 bottom-8 aspect-1020/410 w-[60%] md:bottom-12 md:w-[84%]",
        )}
      />
      <span className="mt-auto text-sm text-muted">{detail}</span>
    </Link>
  );
};
