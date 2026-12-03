import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { GLOBAL_EVENTS } from "../../utils/global-events";
import { GithubIcon } from "../icons/github-icon";
import { MenuIcon } from "../icons/menu-icon";
import { MoonIcon } from "../icons/moon-icon";
import { SearchIcon } from "../icons/search-icon";
import { SunIcon } from "../icons/sun-icon";
import { Breadcrumbs } from "./breadcrumbs";
import { ButtonIcon } from "./button-icon";
import { Logo } from "./logo";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";
import type { Breadcrumb } from "./breadcrumbs";

export type PublicHeaderOptions = {
  showBreadcrumbs?: boolean;
  showLogo?: boolean;
  showQuickLinks?: boolean;
  quickLinks?: {
    label: string;
    to: LinkProps["to"];
  }[];
  showGithubLink?: boolean;
  showHamburgerMenu?: boolean;
  showOmniSearchButton?: boolean;
  showThemeButton?: boolean;
  maxSize?: "6xl" | "7xl";
};

export const PublicHeader: FC<
  PublicHeaderOptions & {
    breadcrumbs?: Breadcrumb[];
    className?: string;
  }
> = ({
  showBreadcrumbs = false,
  showLogo = false,
  showQuickLinks = false,
  quickLinks = [],
  showGithubLink = false,
  showHamburgerMenu = false,
  showOmniSearchButton = false,
  showThemeButton = false,
  breadcrumbs = [],
  maxSize = "7xl",
  className,
}) => {
  const hasBreadcrumbs = showBreadcrumbs && breadcrumbs.length > 0;
  const hasQuickLinks = showQuickLinks && quickLinks.length > 0;
  const actuallyShowQuickLinks = hasQuickLinks && !hasBreadcrumbs;

  return (
    <header
      className={cn(
        "w-full h-10 flex flex-none items-center border-b",
        "border-rule bg-paper px-2 lg:px-4",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full min-w-0 items-center gap-3 sm:gap-6",
          maxSize === "6xl" && "max-w-6xl",
          maxSize === "7xl" && "max-w-7xl",
        )}
      >
        {showLogo && (
          <Link
            aria-label="Chair Flight home"
            to="/"
            className={cn(
              "flex items-center gap-2 text-ink no-underline",
              "max-lg:min-h-8 max-lg:min-w-8",
            )}
          >
            <Logo />
            <span
              className={cn(
                "text-sm font-bold tracking-widest whitespace-nowrap uppercase",
                hasBreadcrumbs && "max-md:hidden",
              )}
            >
              Chair Flight
            </span>
          </Link>
        )}
        {actuallyShowQuickLinks &&
          quickLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-ink no-underline hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        {hasBreadcrumbs && <Breadcrumbs items={breadcrumbs} />}

        <div className="flex flex-none items-center lg:gap-1 ml-auto">
          {showOmniSearchButton && (
            <>
              <ButtonIcon
                label="Search Chair Flight"
                aria-haspopup="dialog"
                aria-keyshortcuts="Meta+K Control+K"
                title="Search (⌘K / Ctrl+K)"
                className="lg:hidden"
                onClick={() => {
                  window.dispatchEvent(new Event(GLOBAL_EVENTS.omniSearchOpen));
                }}
              >
                <SearchIcon />
              </ButtonIcon>
              <button
                type="button"
                aria-label="Search Chair Flight"
                aria-haspopup="dialog"
                aria-keyshortcuts="Meta+K Control+K"
                title="Search (⌘K / Ctrl+K)"
                className={cn(
                  "mr-2 flex h-8 w-56 cursor-pointer items-center gap-2",
                  "rounded-xl border-0 bg-rule/50 px-3 text-left",
                  "text-sm text-muted hover:bg-rule max-lg:hidden",
                  "focus-visible:outline-1 focus-visible:-outline-offset-2",
                )}
                onClick={() => {
                  window.dispatchEvent(new Event(GLOBAL_EVENTS.omniSearchOpen));
                }}
              >
                <SearchIcon className="size-4 flex-none" />
                <span className="flex-1">Search...</span>
                <kbd className="font-mono text-[11px]">⌘K</kbd>
              </button>
            </>
          )}
          {showGithubLink && (
            <a
              aria-label="GitHub"
              href="https://github.com/chair-flight/chair-flight"
              target="_blank"
              rel="noreferrer"
              className={cn(
                "inline-flex size-8 flex-none items-center justify-center rounded-md",
                "text-ink hover:text-accent [&_svg]:size-4",
                "focus-visible:outline-1 focus-visible:-outline-offset-2",
              )}
            >
              <GithubIcon />
            </a>
          )}
          {showThemeButton && (
            <ButtonIcon
              label="Switch Light / Dark mode"
              onClick={() => {
                window.dispatchEvent(new Event(GLOBAL_EVENTS.themeToggle));
              }}
            >
              <SunIcon className="in-data-[theme=dark]:hidden" />
              <MoonIcon className="hidden in-data-[theme=dark]:block" />
            </ButtonIcon>
          )}
          {showHamburgerMenu && (
            <ButtonIcon
              label="Menu"
              className="md:hidden"
              onClick={() => {
                window.dispatchEvent(
                  new Event(GLOBAL_EVENTS.hamburguerMenuOpen),
                );
              }}
            >
              <MenuIcon />
            </ButtonIcon>
          )}
        </div>
      </div>
    </header>
  );
};
