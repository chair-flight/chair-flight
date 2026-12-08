import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { Checkbox } from "./checkbox";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";
import type { IconProps } from "../icons/svg-icon";

type HamburguerNavEntry =
  | {
      type: "link";
      label: string;
      icon?: FC<IconProps>;
      link?: LinkProps;
      disabled?: boolean;
    }
  | {
      type: "checkbox";
      label: string;
      checked: boolean;
      onChange: () => void;
      disabled?: boolean;
    }
  | {
      type: "divider";
    };

export const HamburgerMenu: FC<{
  open: boolean;
  entries: HamburguerNavEntry[];
  onClose: () => void;
}> = ({ open, entries, onClose }) => (
  <div
    inert={!open}
    className={cn(
      "fixed inset-0 z-50 overflow-hidden md:hidden",
      !open && "pointer-events-none",
    )}
  >
    <button
      type="button"
      aria-label="Close menu"
      tabIndex={open ? 0 : -1}
      onClick={onClose}
      className={cn(
        "absolute inset-0 cursor-default border-0 bg-black/50",
        "transition-opacity duration-150 ease-out motion-reduce:transition-none",
        open ? "opacity-100" : "opacity-0",
      )}
    />
    <nav
      className={cn(
        "absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col overflow-y-auto",
        "rounded-t-xl border-t border-rule bg-paper p-3",
        "transition-transform motion-reduce:transition-none",
        open
          ? "translate-y-0 duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          : "translate-y-full duration-150 ease-in",
      )}
    >
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {entries.map((entry, index) => {
          const previous = entries[index - 1];
          const previousLabel =
            previous && "label" in previous ? previous.label : "start";
          const className = cn(
            "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2",
            "text-sm font-medium text-ink no-underline hover:text-accent",
            "aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent",
            "aria-disabled:cursor-default aria-disabled:opacity-50",
            "has-disabled:cursor-default has-disabled:opacity-50",
            "aria-disabled:hover:text-ink has-disabled:hover:text-ink",
          );

          if (entry.type === "divider") {
            return (
              <li key={`divider-after-${previousLabel}`}>
                <hr className="mx-3 my-1 border-0 border-t border-rule" />
              </li>
            );
          }

          if (entry.type === "link") {
            return (
              <li key={`${entry.type}-${entry.label}`}>
                <Link
                  {...entry.link}
                  disabled={entry.disabled}
                  onClick={entry.disabled ? undefined : onClose}
                  className={className}
                >
                  {entry.icon && <entry.icon />}
                  {entry.label}
                </Link>
              </li>
            );
          }

          if (entry.type === "checkbox") {
            return (
              <li key={`${entry.type}-${entry.label}`}>
                <Checkbox
                  labelClassName={className}
                  checked={entry.checked}
                  disabled={entry.disabled}
                  onChange={entry.onChange}
                  className="disabled:cursor-default"
                >
                  {entry.label}
                </Checkbox>
              </li>
            );
          }
          return null;
        })}
      </ul>
    </nav>
  </div>
);
