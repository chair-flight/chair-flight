import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { cn } from "../../utils/cn";
import { Logo } from "../base/logo";
import { PageBackground1 } from "../outlines/page-background-1";
import type { LinkProps } from "@tanstack/react-router";
import type { FC, ReactNode } from "react";

type NavEntry = {
  id: string;
  label: string;
  active?: boolean;
  link?: LinkProps;
  onSelect?: () => void;
  entries?: NavEntry[];
};

const Root: FC<{
  background: FC<{ className?: string }>;
  children: ReactNode;
}> = ({ background: Background, children }) => {
  return (
    <div
      className={cn(
        "relative isolate flex h-dvh flex-col overflow-hidden",
        "bg-canvas text-ink",
      )}
    >
      <Background
        className={cn(
          "pointer-events-none fixed inset-0 -z-10 size-full",
          "text-accent",
          Background === PageBackground1
            ? "opacity-[0.48] max-sm:opacity-[0.38]"
            : "opacity-[0.24]",
        )}
      />
      {children}
    </div>
  );
};

const NavList: FC<{
  entries: NavEntry[];
  depth?: number;
  onNavigate?: () => void;
}> = ({ entries, depth = 0, onNavigate }) => (
  <ul className="m-0 flex list-none flex-col gap-1 p-0">
    {entries.map((entry) => (
      <li key={entry.id} className="flex flex-col gap-1">
        {(() => {
          const className = cn(
            "flex w-full cursor-pointer items-center rounded-md py-2 pr-3",
            "text-left text-sm font-medium no-underline",
            entry.active
              ? "bg-accent-soft text-accent"
              : "bg-transparent text-ink hover:text-accent",
          );
          const style = { paddingLeft: `${0.75 + depth * 0.75}rem` };
          return entry.link ? (
            <Link
              {...entry.link}
              aria-current={entry.active ? "page" : undefined}
              onClick={() => onNavigate?.()}
              style={style}
              className={className}
            >
              {entry.label}
            </Link>
          ) : (
            <button
              type="button"
              aria-current={entry.active ? "page" : undefined}
              onClick={() => {
                entry.onSelect?.();
                onNavigate?.();
              }}
              style={style}
              className={cn(className, "border-0")}
            >
              {entry.label}
            </button>
          );
        })()}
        {entry.entries && (
          <NavList
            entries={entry.entries}
            depth={depth + 1}
            onNavigate={onNavigate}
          />
        )}
      </li>
    ))}
  </ul>
);

const Main: FC<{
  className?: string;
  children: ReactNode;
}> = ({ className, children }) => {
  return (
    <main
      data-scroll-reset
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
        className,
      )}
    >
      {children}
    </main>
  );
};

const Footer: FC = () => (
  <footer className="flex-none border-t border-rule">
    <div
      className={cn(
        "mx-auto grid w-full max-w-4xl grid-cols-2 gap-6 px-4 py-8",
        "text-sm md:grid-cols-4",
        "[&_a]:text-muted [&_a]:no-underline",
        "[&_a:hover]:text-accent [&_a:hover]:underline",
        "[&_h3]:m-0 [&_h3]:mb-2 [&_h3]:text-xs [&_h3]:font-semibold",
        "[&_h3]:tracking-widest [&_h3]:uppercase",
        "[&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:flex-col",
        "[&_ul]:gap-1.5 [&_ul]:p-0",
      )}
    >
      <div className="flex flex-col gap-2">
        <span className="flex items-center gap-2 font-semibold">
          <Logo />
          Chair Flight
        </span>
        <span className="text-xs text-muted">
          Built by students for students.
        </span>
      </div>
      <nav aria-label="Modules">
        <h3>Modules</h3>
        <ul>
          <li>
            <Link to="/question-banks/atpl_a">ATPL</Link>
          </li>
          <li>
            <Link to="/question-banks/ppl_a">PPL</Link>
          </li>
          <li>
            <Link to="/question-banks/a320">A320</Link>
          </li>
          <li>
            <Link to="/question-banks/b737">B737</Link>
          </li>
          <li>
            <Link to="/question-banks">All modules</Link>
          </li>
        </ul>
      </nav>
      <nav aria-label="Chair Flight">
        <h3>Chair Flight</h3>
        <ul>
          <li>
            <Link to="/about">About us</Link>
          </li>
          <li>
            <Link to="/blog">Blog</Link>
          </li>
          <li>
            <a
              href="https://github.com/chair-flight/chair-flight"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </li>
        </ul>
      </nav>
      <nav aria-label="Legal">
        <h3>Legal</h3>
        <ul>
          <li>
            <Link to="/terms">Terms of service</Link>
          </li>
          <li>
            <Link to="/privacy">Privacy</Link>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
);

const HamburgerMenu: FC<{
  open: boolean;
  entries: NavEntry[];
  onClose: () => void;
}> = ({ open, entries, onClose }) => {
  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", onClose);
    return () => window.removeEventListener("resize", onClose);
  }, [open, onClose]);

  return (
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
        <NavList entries={entries} onNavigate={onClose} />
      </nav>
    </div>
  );
};

const SidebarNav: FC<{
  entries: NavEntry[];
  className?: string;
}> = ({ entries, className }) => (
  <nav
    aria-label="Sections"
    className={cn(
      "hidden w-56 flex-none pt-6 md:order-last md:block",
      className,
    )}
  >
    <NavList entries={entries} />
  </nav>
);

export const Public = Object.assign(Root, {
  Main,
  Footer,
  HamburgerMenu,
  SidebarNav,
});
