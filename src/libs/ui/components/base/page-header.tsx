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
import type { FC } from "react";
import type { Breadcrumb } from "./breadcrumbs";

export const PageHeader: FC<{
  showGithubLink?: boolean;
  showHamburgerMenu?: boolean;
  showOmniSearchButton?: boolean;
  showThemeButton?: boolean;
  breadcrumbs?: Breadcrumb[];
  className?: string;
}> = ({
  showGithubLink = false,
  showHamburgerMenu = false,
  showOmniSearchButton = false,
  showThemeButton = false,
  breadcrumbs = [],
  className,
}) => {
  // Below md, a trail of three or more takes the logo's place.
  const hasBreadcrumbs = breadcrumbs.length > 0;
  const hasLongTrail = breadcrumbs.length > 2;

  return (
    <div className={cn("h-10 flex-none max-md:h-12", className)}>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 flex h-10 items-center border-b max-md:h-12",
          "border-rule bg-paper px-2 will-change-transform lg:px-4",
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full min-w-0 items-center gap-3 sm:gap-6",
            "max-md:[&_button]:size-10 max-md:[&_button_svg]:size-5",
            "max-w-6xl",
          )}
        >
          <Link
            aria-label="Chair Flight home"
            to="/"
            className={cn(
              "flex items-center gap-2 text-ink no-underline",
              "max-lg:min-h-8 max-lg:min-w-8",
              hasLongTrail && "max-md:hidden",
            )}
          >
            <Logo className="max-md:size-7" />
            <span
              className={cn(
                "text-sm font-bold tracking-widest whitespace-nowrap uppercase",
                hasBreadcrumbs && "max-md:hidden",
              )}
            >
              Chair Flight
            </span>
          </Link>
          {hasBreadcrumbs && <Breadcrumbs items={breadcrumbs} />}

          <div className="ml-auto flex flex-none items-center lg:gap-1">
            {showOmniSearchButton && (
              <>
                <ButtonIcon
                  label="Search Chair Flight"
                  aria-haspopup="dialog"
                  aria-keyshortcuts="Meta+K Control+K"
                  title="Search (⌘K / Ctrl+K)"
                  className="lg:hidden"
                  onClick={() => {
                    window.dispatchEvent(
                      new Event(GLOBAL_EVENTS.omniSearchOpen),
                    );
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
                    "mr-2 flex h-7 w-56 cursor-pointer items-center gap-2",
                    "rounded-md border-0 bg-canvas px-2 text-left text-xs",
                    "text-muted transition-colors hover:text-ink max-lg:hidden",
                    "focus-visible:outline-1 focus-visible:-outline-offset-2",
                  )}
                  onClick={() => {
                    window.dispatchEvent(
                      new Event(GLOBAL_EVENTS.omniSearchOpen),
                    );
                  }}
                >
                  <SearchIcon className="size-3.5 flex-none" />
                  <span className="flex-1">Search…</span>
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
                  "max-md:size-10 max-md:[&_svg]:size-5",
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
    </div>
  );
};
