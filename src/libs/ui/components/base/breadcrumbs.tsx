import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { cn } from "../../utils/cn";
import { ChevronRightIcon } from "../icons/chevron-right-icon";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";

export type Breadcrumb = {
  label: string;
  mono?: boolean;
  link?: LinkProps;
  onClick?: () => void;
};

export const Breadcrumbs: FC<{ items: Breadcrumb[] }> = ({ items }) => {
  const isLong = items.length > 3;
  const parent = items.at(-2);

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 flex-1 items-center gap-1 text-sm"
    >
      {items.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === items.length - 1 && !isFirst;
        const isHidden = isLong && !isFirst && !isLast;
        const className = cn(
          isFirst && "flex-none font-semibold text-ink",
          !isFirst && !isLast && "min-w-0 truncate text-ink",
          isLast && "min-w-0 truncate text-muted",
          isHidden && "max-md:hidden",
          item.mono && "font-mono",
        );

        return (
          <Fragment key={item.label}>
            {isLast && isLong && (
              <>
                <ChevronRightIcon
                  size={14}
                  className="flex-none text-muted md:hidden"
                />
                {parent?.link ? (
                  <Link
                    activeOptions={{ exact: true }}
                    {...parent.link}
                    aria-label={`Back to ${parent.label}`}
                    className={cn(
                      "flex-none px-1 text-ink no-underline md:hidden",
                      "hover:text-accent",
                    )}
                  >
                    …
                  </Link>
                ) : (
                  <span className="flex-none px-1 text-muted md:hidden">…</span>
                )}
              </>
            )}
            {!isFirst && (
              <ChevronRightIcon
                size={14}
                className={cn(
                  "flex-none text-muted",
                  isHidden && "max-md:hidden",
                )}
              />
            )}
            {item.link ? (
              <Link
                activeOptions={{ exact: true }}
                {...item.link}
                className={cn(
                  isFirst && "flex-none font-semibold text-ink",
                  "hover:text-accent",
                  !isFirst && !isLast && "min-w-0 truncate text-ink",
                  isLast && "min-w-0 truncate text-muted",
                  isHidden && "max-md:hidden",
                  item.mono && "font-mono",
                  "no-underline",
                )}
              >
                {item.label}
              </Link>
            ) : item.onClick ? (
              <button
                type="button"
                onClick={item.onClick}
                className={cn(
                  className,
                  "cursor-pointer border-0 bg-transparent p-0 text-left",
                  "hover:text-accent",
                )}
              >
                {item.label}
              </button>
            ) : (
              <span
                className={className}
                aria-current={index === items.length - 1 ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
};
