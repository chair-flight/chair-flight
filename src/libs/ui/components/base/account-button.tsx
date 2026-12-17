import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../utils/cn";
import { AccountIcon } from "../icons/account-icon";
import { SignOutIcon } from "../icons/sign-out-icon";
import { ButtonIcon } from "./button-icon";
import type { FC } from "react";

export const AccountButton: FC<{
  username?: string;
  admin?: boolean;
}> = ({ username, admin = false }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const href = useLocation({ select: (location) => location.href });

  useEffect(() => {
    if (!open) return;
    const close = (event: Event): void => {
      const isInside = containerRef.current?.contains(event.target as Node);
      if (!isInside) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const entryClass = cn(
    "flex items-center gap-2 px-3 py-2 text-[13px] text-ink no-underline",
    "hover:bg-accent-soft hover:text-accent",
  );

  if (!username) {
    return (
      <Link
        aria-label="Sign in"
        title="Sign in"
        to="/sign-in"
        search={{ redirect: href }}
        className={cn(
          "inline-flex size-8 flex-none items-center justify-center rounded-md",
          "max-md:size-10 max-md:[&_svg]:size-5",
          "text-ink hover:text-accent [&_svg]:size-4",
          "focus-visible:outline-1 focus-visible:-outline-offset-2",
        )}
      >
        <AccountIcon />
      </Link>
    );
  }

  return (
    <div ref={containerRef} className="relative flex-none">
      <ButtonIcon
        label="Account"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <AccountIcon />
      </ButtonIcon>
      {open && (
        <div
          className={cn(
            "absolute top-full right-0 z-50 mt-1 w-44 overflow-hidden",
            "rounded-md border border-rule-strong bg-paper py-1 shadow-lg",
          )}
        >
          <p className="m-0 truncate px-3 py-1 text-xs text-muted">
            {username}
          </p>
          {admin && (
            <Link
              to="/admin/analytics"
              className={entryClass}
              onClick={() => setOpen(false)}
            >
              Analytics
            </Link>
          )}
          <a href="/sign-out" className={entryClass}>
            <SignOutIcon />
            Sign out
          </a>
        </div>
      )}
    </div>
  );
};
