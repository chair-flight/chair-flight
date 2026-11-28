import { useCallback, useId, useState } from "react";
import { cn } from "../../utils/cn";
import { BlogPostIcon } from "../icons/blog-post-icon";
import { CloseIcon } from "../icons/close-icon";
import { LearningObjectiveIcon } from "../icons/learning-objective-icon";
import { QuestionIcon } from "../icons/question-icon";
import { SearchIcon } from "../icons/search-icon";
import { ButtonIcon } from "./button-icon";
import { Kbd } from "./kbd";
import type { ChangeEvent, FC, KeyboardEvent, MouseEvent } from "react";

const Match: FC<{ text: string; terms: string[] }> = ({ text, terms }) => {
  const escaped = terms
    .filter(Boolean)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) return text;
  return text
    .split(new RegExp(`(${escaped.join("|")})`, "gi"))
    .map((part, i) =>
      i % 2 ? (
        <mark key={`${i}-${part}`} className="bg-warning/35 font-bold text-ink">
          {part}
        </mark>
      ) : (
        part
      ),
    );
};

export const OmniSearchDialog: FC<{
  searchPlaceholder?: string;
  searchScope?: string;
  searchValue?: string;
  index: {
    section: string;
    items: { text: string; href: string }[];
  }[];
  results?: {
    type: "question" | "learning-objective" | "blog-post";
    id: string;
    info: string;
    href: string;
    text: string;
    terms: string[];
  }[];
  status?: string;
  showFooter?: boolean;
  activeIndex?: number;
  onSearchValueChange?: (value: string) => void;
  onSearchScopeChange?: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  onCloseButtonClick?: () => void;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}> = ({
  searchPlaceholder = "Search Chair Flight…",
  searchScope,
  searchValue = "",
  index,
  results,
  status,
  showFooter = true,
  activeIndex,
  onSearchValueChange,
  onSearchScopeChange,
  onKeyDown,
  onCloseButtonClick,
  onLinkClick,
}) => {
  const [value, setValue] = useState(searchValue);
  const [scope, setScope] = useState(searchScope);
  const id = useId();
  const visibleResults = results?.slice(0, 20);
  const links = visibleResults ?? index.flatMap((section) => section.items);
  const selectedClass = "rounded bg-accent-soft outline outline-accent/40";

  const change = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setValue(event.target.value);
      onSearchValueChange?.(event.target.value);
    },
    [onSearchValueChange],
  );

  const removeScope = useCallback(() => {
    setScope(undefined);
    onSearchScopeChange?.("");
  }, [onSearchScopeChange]);

  return (
    <search
      aria-label="Search Chair Flight"
      onKeyDown={onKeyDown}
      className={cn(
        "flex h-[min(38rem,85dvh)] w-[min(44rem,calc(100vw-1rem))]",
        "flex-col overflow-hidden bg-paper text-ink",
      )}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-rule p-2">
        <SearchIcon size={20} className="shrink-0 text-muted" />
        {scope && (
          <button
            type="button"
            onClick={removeScope}
            className={cn(
              "flex shrink-0 items-center gap-1 rounded border border-accent/25",
              "bg-accent-soft px-2 py-1 text-xs text-accent",
            )}
            aria-label={`Remove ${scope} scope`}
          >
            {scope}
            <CloseIcon size={12} />
          </button>
        )}
        <input
          value={value}
          onChange={change}
          placeholder={searchPlaceholder}
          aria-label="Search"
          aria-controls={`${id}-links`}
          aria-activedescendant={
            activeIndex !== undefined && links[activeIndex]
              ? `${id}-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          maxLength={200}
          className="min-w-0 flex-1 bg-transparent py-2 outline-none"
        />
        <ButtonIcon label="Close search" onClick={onCloseButtonClick}>
          <CloseIcon />
        </ButtonIcon>
      </div>
      <div
        id={`${id}-links`}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
      >
        {status ? (
          <p role="status" className="p-8 text-center text-sm text-muted">
            {status}
          </p>
        ) : visibleResults ? (
          visibleResults.length ? (
            <div className="grid gap-2">
              {visibleResults.map((result, i) => {
                const Icon = {
                  question: QuestionIcon,
                  "learning-objective": LearningObjectiveIcon,
                  "blog-post": BlogPostIcon,
                }[result.type];

                return (
                  <a
                    key={result.href}
                    id={`${id}-${i}`}
                    href={result.href}
                    data-omni-link
                    aria-current={activeIndex === i ? "true" : undefined}
                    onClick={onLinkClick}
                    className={cn(
                      "flex h-24 items-center gap-3 rounded border border-rule",
                      "p-3 no-underline hover:bg-accent-soft",
                      activeIndex === i && selectedClass,
                    )}
                  >
                    <Icon size={28} className="shrink-0 text-accent" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2 text-sm">
                        <span className="shrink-0 font-semibold text-accent">
                          {result.id}
                        </span>
                        <span className="truncate text-xs text-muted">
                          {result.info}
                        </span>
                      </span>
                      <span className="mt-1 line-clamp-2 text-sm leading-5 text-muted">
                        <Match text={result.text} terms={result.terms} />
                      </span>
                    </span>
                  </a>
                );
              })}
            </div>
          ) : (
            <p role="status" className="p-8 text-center text-sm text-muted">
              Nothing found{value && ` for “${value}”`}.
            </p>
          )
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {index.map((section, sectionIndex) => (
              <section key={section.section}>
                <h2 className="m-0 mb-2 text-xs font-bold text-muted">
                  {section.section}
                </h2>
                <div className="flex flex-col items-start gap-2 pl-2">
                  {section.items.map((item, itemIndex) => {
                    const i =
                      index
                        .slice(0, sectionIndex)
                        .reduce((sum, group) => sum + group.items.length, 0) +
                      itemIndex;
                    return (
                      <a
                        key={item.href}
                        id={`${id}-${i}`}
                        href={item.href}
                        data-omni-link
                        onClick={onLinkClick}
                        aria-current={activeIndex === i ? "true" : undefined}
                        className={cn(
                          "text-sm text-accent no-underline underline-offset-4",
                          "hover:underline",
                          activeIndex === i && selectedClass,
                        )}
                      >
                        {item.text}
                      </a>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
      {showFooter && (
        <footer
          className={cn(
            "flex shrink-0 flex-wrap items-center gap-4 border-t border-rule",
            "p-2 text-xs text-muted",
          )}
        >
          <span>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> Navigate
          </span>
          <span>
            <Kbd>↵</Kbd> Open
          </span>
          <span>
            <Kbd>esc</Kbd> Close
          </span>
          <span>
            <Kbd>⌘</Kbd> <Kbd>K</Kbd> Search
          </span>
        </footer>
      )}
    </search>
  );
};
