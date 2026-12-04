import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ButtonIcon } from "../../libs/ui/components/base/button-icon";
import { Logo } from "../../libs/ui/components/base/logo";
import { ChevronRightIcon } from "../../libs/ui/components/icons/chevron-right-icon";
import { CloseIcon } from "../../libs/ui/components/icons/close-icon";
import { MenuIcon } from "../../libs/ui/components/icons/menu-icon";
import { MoonIcon } from "../../libs/ui/components/icons/moon-icon";
import { SunIcon } from "../../libs/ui/components/icons/sun-icon";
import { cn } from "../../libs/ui/utils/cn";
import { GLOBAL_EVENTS } from "../../libs/ui/utils/global-events";
import { CodeSnippets } from "./-components/code-snippets";
import type { FC } from "react";
import type { Story } from "../../libs/ui/types/story";

const GROUPS: Story["group"][] = ["Foundations", "Base", "Elements", "SVG"];

const STORY_MODULES = import.meta.glob<Record<string, unknown>>(
  "./-stories/*.story.tsx",
  { eager: true },
);

const STORIES = Object.entries(STORY_MODULES)
  .flatMap(([file, module]) =>
    Object.values(module)
      .filter(
        (value): value is Story =>
          typeof value === "function" && "group" in value,
      )
      .map((story) => ({
        id: file.replace("./-stories/", "").replace(".story.tsx", ""),
        story,
      })),
  )
  .toSorted((a, b) => a.story.title.localeCompare(b.story.title));

const COLLAPSED_GROUPS_KEY = "design-system-collapsed-groups";

const DesignSystemPage: FC = () => {
  const { story: storyId } = Route.useParams();
  const currentStory = STORIES.find(({ id }) => id === storyId);
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const [collapsedGroupsLoaded, setCollapsedGroupsLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COLLAPSED_GROUPS_KEY);
      if (stored) setCollapsedGroups(JSON.parse(stored));
    } catch {
      setCollapsedGroups([]);
    }
    setCollapsedGroupsLoaded(true);
  }, []);

  useEffect(() => {
    if (!collapsedGroupsLoaded) return;
    try {
      localStorage.setItem(
        COLLAPSED_GROUPS_KEY,
        JSON.stringify(collapsedGroups),
      );
    } catch {
      return;
    }
  }, [collapsedGroups, collapsedGroupsLoaded]);

  const toggleGroup = (title: string) => {
    setCollapsedGroups((previous) =>
      previous.includes(title)
        ? previous.filter((collapsed) => collapsed !== title)
        : [...previous, title],
    );
  };

  if (storyId && !currentStory) {
    return (
      <Navigate
        to="/design-system/{-$story}"
        params={{ story: undefined }}
        replace
      />
    );
  }

  return (
    <div
      className={cn(
        "grid min-h-dvh max-md:content-start bg-canvas text-ink md:h-dvh",
        "md:grid-cols-[240px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]",
        "md:overflow-hidden",
      )}
    >
      <aside
        className={cn(
          "relative z-10 border-b border-rule bg-paper p-4 md:overscroll-none",
          "max-md:max-h-[40dvh] overflow-y-auto md:max-h-none",
          "md:border-r md:border-b-0",
        )}
      >
        <div className="flex items-center justify-between gap-2 md:mb-4">
          <Link
            to="/design-system/{-$story}"
            params={{ story: undefined }}
            className={cn(
              "flex items-center gap-2 text-[15px] font-bold text-ink",
              "no-underline",
            )}
          >
            <Logo className="size-5" />
            Design system
          </Link>
          <div className="flex items-center gap-1">
            <ButtonIcon
              label="Switch Light / Dark mode"
              onClick={() => {
                window.dispatchEvent(new Event(GLOBAL_EVENTS.themeToggle));
              }}
            >
              <SunIcon className="in-data-[theme=dark]:hidden" />
              <MoonIcon className="hidden in-data-[theme=dark]:block" />
            </ButtonIcon>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((previous) => !previous)}
              className={cn(
                "inline-flex size-8 cursor-pointer items-center",
                "justify-center border-0 bg-transparent p-0 text-ink md:hidden",
              )}
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
        <nav
          className={cn(
            "flex flex-col gap-4",
            menuOpen
              ? cn(
                  "max-md:fixed max-md:inset-x-0 max-md:top-15 max-md:bottom-0",
                  "max-md:overflow-y-auto max-md:bg-paper max-md:p-4",
                )
              : "max-md:hidden",
          )}
        >
          {GROUPS.map((group) => {
            const collapsed = collapsedGroups.includes(group);
            const groupStories = STORIES.filter(
              ({ story }) => story.group === group,
            );

            return (
              <div key={group}>
                <h2 className="m-0 mb-1.5">
                  <button
                    type="button"
                    aria-expanded={!collapsed}
                    onClick={() => toggleGroup(group)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-1",
                      "border-0 bg-transparent p-0 text-left text-[11px]",
                      "font-semibold tracking-[.06em] text-muted uppercase",
                      "hover:text-ink",
                    )}
                  >
                    <ChevronRightIcon
                      className={cn(
                        "size-3 transition-transform",
                        collapsed ? "" : "rotate-90",
                      )}
                    />
                    {group}
                  </button>
                </h2>
                {collapsed ? null : (
                  <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                    {groupStories.map(({ id, story }) => (
                      <li key={id}>
                        <Link
                          to="/design-system/{-$story}"
                          params={{ story: id }}
                          onClick={() => setMenuOpen(false)}
                          className={
                            id === currentStory?.id
                              ? cn(
                                  "block rounded-md bg-accent-soft px-2.5",
                                  "py-1.5 text-[13px] font-semibold",
                                  "text-accent no-underline",
                                )
                              : cn(
                                  "block rounded-md px-2.5 py-1.5 text-[13px]",
                                  "font-semibold text-muted no-underline",
                                  "hover:text-ink",
                                )
                          }
                        >
                          {story.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
      <main
        data-scroll-reset
        className="min-w-0 md:overflow-y-auto md:overscroll-y-contain"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
          {currentStory ? (
            <>
              <header>
                <h1 className="m-0 text-2xl font-bold">
                  {currentStory.story.title}
                </h1>
                <p className="mt-1 mb-0 text-sm text-muted">
                  {currentStory.story.about}
                </p>
              </header>
              <currentStory.story />
              {currentStory.story.snippet && (
                <CodeSnippets snippet={currentStory.story.snippet} />
              )}
            </>
          ) : (
            <>
              <header>
                <h1 className="m-0 text-2xl font-bold">Design system</h1>
                <p className="mt-1 mb-0 text-sm text-muted">
                  Pick a story to see it.
                </p>
              </header>
              {GROUPS.map((group) => (
                <section key={group} className="flex flex-col gap-2">
                  <h2
                    className={cn(
                      "m-0 text-[11px] font-semibold tracking-[.06em]",
                      "text-muted uppercase",
                    )}
                  >
                    {group}
                  </h2>
                  <ul
                    className={cn(
                      "m-0 grid list-none gap-2 p-0",
                      "sm:grid-cols-2 lg:grid-cols-3",
                    )}
                  >
                    {STORIES.filter(({ story }) => story.group === group).map(
                      ({ id, story }) => (
                        <li key={id}>
                          <Link
                            to="/design-system/{-$story}"
                            params={{ story: id }}
                            className={cn(
                              "block h-full rounded-md border border-rule",
                              "bg-paper p-3 no-underline hover:border-accent",
                            )}
                          >
                            <div className="text-[13px] font-semibold text-ink">
                              {story.title}
                            </div>
                            <div className="mt-0.5 text-xs text-muted">
                              {story.about}
                            </div>
                          </Link>
                        </li>
                      ),
                    )}
                  </ul>
                </section>
              ))}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export const Route = createFileRoute(
  "/(design-system)/design-system/{-$story}",
)({
  head: () => ({
    meta: [{ title: "Design system" }, { name: "robots", content: "noindex" }],
  }),
  component: DesignSystemPage,
});
