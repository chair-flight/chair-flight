import { useId, useState } from "react";
import { cn } from "../../utils/cn";
import { BlogPostIcon } from "../icons/blog-post-icon";
import { ChaptersIcon } from "../icons/chapters-icon";
import { CloseIcon } from "../icons/close-icon";
import { CreateNewTestIcon } from "../icons/create-new-test-icon";
import { LearningObjectiveIcon } from "../icons/learning-objective-icon";
import { LinkIcon } from "../icons/link-icon";
import { MyTestsIcon } from "../icons/my-tests-icon";
import { QuestionIcon } from "../icons/question-icon";
import { SearchIcon } from "../icons/search-icon";
import { SubjectsIcon } from "../icons/subjects-icon";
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
    .map((part, i, parts) => ({
      part,
      isMatch: i % 2 === 1,
      start: parts.slice(0, i).join("").length,
    }))
    .map(({ part, isMatch, start }) =>
      isMatch ? (
        <mark key={start} className="bg-warning/35 font-bold text-ink">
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
  results?: {
    type:
      | "chapter"
      | "site-page"
      | "subjects-page"
      | "chapters-page"
      | "tests-page"
      | "create-test-page"
      | "learning-objectives-page"
      | "question"
      | "learning-objective"
      | "blog-post";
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
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  onCloseButtonClick?: () => void;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}> = ({
  searchPlaceholder = "Search Chair Flight…",
  searchScope,
  searchValue = "",
  results,
  status,
  showFooter = true,
  activeIndex,
  onSearchValueChange,
  onKeyDown,
  onCloseButtonClick,
  onLinkClick,
}) => {
  const [value, setValue] = useState(searchValue);
  const [isExpanded, setExpanded] = useState(Boolean(searchValue.trim()));
  const id = useId();
  const visibleResults = results?.slice(0, 20);
  const selectedClass = "rounded bg-accent-soft outline outline-accent/40";

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
    if (event.target.value.trim()) setExpanded(true);
    onSearchValueChange?.(event.target.value);
  };

  return (
    <search
      aria-label="Search Chair Flight"
      onKeyDown={onKeyDown}
      className={cn(
        "flex w-[min(44rem,calc(100vw-1rem))] flex-col sm:overflow-hidden",
        "bg-paper text-ink max-sm:min-h-dvh max-sm:w-full",
        "in-data-omni-page:pt-12",
        isExpanded && "sm:h-[min(38rem,85dvh)]",
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center gap-2 border-b border-rule p-2",
          "max-sm:h-12 max-sm:py-0",
          "in-data-omni-page:fixed in-data-omni-page:inset-x-0",
          "in-data-omni-page:top-0 in-data-omni-page:z-10",
          "in-data-omni-page:bg-paper",
          !isExpanded && "sm:border-b-0",
        )}
      >
        {searchScope && (
          <span
            className={cn(
              "-my-2 -ml-2 flex shrink-0 items-center self-stretch border-r",
              "border-rule bg-ink/5 px-4 text-xs font-semibold text-muted",
              "max-sm:my-0 max-sm:px-3",
            )}
          >
            {searchScope}
          </span>
        )}
        <SearchIcon size={20} className="shrink-0 text-muted" />
        <input
          value={value}
          onChange={change}
          placeholder={searchPlaceholder}
          aria-label="Search"
          aria-controls={`${id}-links`}
          aria-activedescendant={
            activeIndex !== undefined && visibleResults?.[activeIndex]
              ? `${id}-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          maxLength={200}
          className="min-w-0 flex-1 bg-transparent py-2 outline-none max-sm:py-0"
        />
        <ButtonIcon
          label="Close search"
          className="max-sm:size-10 max-sm:[&_svg]:size-5"
          onClick={onCloseButtonClick}
        >
          <CloseIcon />
        </ButtonIcon>
      </div>
      <div
        id={`${id}-links`}
        className={cn(
          "min-h-0 flex-1 p-2 sm:overflow-y-auto sm:overscroll-contain",
          !isExpanded && "sm:hidden",
        )}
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
                  chapter: ChaptersIcon,
                  "site-page": LinkIcon,
                  "subjects-page": SubjectsIcon,
                  "chapters-page": ChaptersIcon,
                  "tests-page": MyTestsIcon,
                  "create-test-page": CreateNewTestIcon,
                  "learning-objectives-page": LearningObjectiveIcon,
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
          <p className="p-8 text-center text-sm text-muted">
            Search Chair Flight
          </p>
        )}
      </div>
      {showFooter && (
        <footer
          className={cn(
            "flex shrink-0 flex-wrap items-center gap-4 border-t border-rule",
            "p-2 text-xs text-muted pointer-coarse:hidden",
            !isExpanded && "sm:hidden",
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
