import { isMatch, Link, useMatches } from "@tanstack/react-router";
import { Breadcrumbs } from "../../libs/ui/components/base/breadcrumbs";
import { ButtonIcon } from "../../libs/ui/components/base/button-icon";
import { Logo } from "../../libs/ui/components/base/logo";
import { GithubIcon } from "../../libs/ui/components/icons/github-icon";
import { MenuIcon } from "../../libs/ui/components/icons/menu-icon";
import { MoonIcon } from "../../libs/ui/components/icons/moon-icon";
import { SearchIcon } from "../../libs/ui/components/icons/search-icon";
import { SunIcon } from "../../libs/ui/components/icons/sun-icon";
import { cn } from "../../libs/ui/utils/cn";
import { GLOBAL_EVENTS } from "../../libs/ui/utils/global-events";
import type { StaticDataRouteOption } from "@tanstack/react-router";
import type { FC } from "react";
import type { Breadcrumb } from "../../libs/ui/components/base/breadcrumbs";

export const PublicHeader: FC = () => {
  const { options, breadcrumbs } = useMatches({
    select: (matches) => {
      const headers = matches.map((match) => ({
        ...match.staticData.header,
        ...(isMatch(match, "loaderData.header") && match.loaderData?.header),
      }));
      const options: NonNullable<StaticDataRouteOption["header"]> =
        Object.assign({}, ...headers);
      const items = matches.flatMap<Breadcrumb>((match, index) => {
        if (isMatch(match, "loaderData.breadcrumbs") && match.loaderData) {
          return match.loaderData.breadcrumbs;
        }
        const { breadcrumb } = headers[index];
        return breadcrumb ? [breadcrumb] : [];
      });
      const breadcrumbs = items.map<Breadcrumb>((item, index) =>
        index === items.length - 1 ? { ...item, link: undefined } : item,
      );
      return { options, breadcrumbs };
    },
  });

  return (
    <header
      className={cn(
        "relative z-20 flex min-h-10 flex-none items-center gap-3 border-b",
        "border-rule bg-paper px-2 lg:px-4 sm:gap-6",
      )}
    >
      {options.showLogo && (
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
              breadcrumbs.length > 0 && "max-md:hidden",
            )}
          >
            Chair Flight
          </span>
        </Link>
      )}
      {options.showBlogLink && (
        <Link
          to="/blog"
          className="text-sm font-medium text-ink no-underline hover:text-accent"
        >
          Blog
        </Link>
      )}
      {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      {breadcrumbs.length === 0 && <span className="flex-1" />}
      <div className="flex flex-none items-center lg:gap-1">
        {options.showGithubLink && (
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
        {options.showHamburgerMenu && (
          <ButtonIcon
            label="Menu"
            className="md:hidden"
            onClick={() => {
              window.dispatchEvent(new Event(GLOBAL_EVENTS.hamburguerMenuOpen));
            }}
          >
            <MenuIcon />
          </ButtonIcon>
        )}
        {options.showOmniSearchButton && (
          <ButtonIcon
            label="Search Chair Flight"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            title="Search (⌘K / Ctrl+K)"
            onClick={() => {
              window.dispatchEvent(new Event(GLOBAL_EVENTS.omniSearchOpen));
            }}
          >
            <SearchIcon />
          </ButtonIcon>
        )}
        {options.showThemeButton && (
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
      </div>
    </header>
  );
};
