import { isMatch, useMatches, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { z } from "zod/mini";
import { searchContentIndex } from "../../libs/core/search/search-content-index";
import { getContentSearchIndex } from "../../libs/providers/content-search-index";
import { questionBankNameSchema } from "../../libs/schemas/question-bank-raw/question-bank-name";
import { Modal } from "../../libs/ui/components/base/modal";
import { OmniSearchDialog } from "../../libs/ui/components/base/omni-search-dialog";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { cn } from "../../libs/ui/utils/cn";
import { GLOBAL_EVENTS } from "../../libs/ui/utils/global-events";
import type { FC, MouseEvent } from "react";

const SCOPE_LABELS = {
  "atpl-a": "ATPL",
  "ppl-a": "PPL",
  a320: "A320",
  b737: "B737",
} as const;

const searchOmniContent = createServerFn({ method: "GET" })
  .validator(
    z.object({
      scope: z.optional(questionBankNameSchema),
      searchKey: z.string().check(z.trim(), z.minLength(1), z.maxLength(200)),
    }),
  )
  .handler(async ({ data }) => {
    const index = await getContentSearchIndex().getIndex();
    return searchContentIndex({ index, ...data });
  });

const SearchSession: FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const initial = useMatches({
    select: (matches) =>
      matches
        .map((match) =>
          isMatch(match, "loaderData.omniSearch")
            ? (match.loaderData?.omniSearch ?? match.staticData.omniSearch)
            : match.staticData.omniSearch,
        )
        .findLast((config) => config !== undefined),
  });

  const scope = initial?.scope;
  const router = useRouter();
  const container = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<number>();
  const [responseKey, setResponseKey] = useState<string>();
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof searchOmniContent>>
  >([]);
  const [failed, setFailed] = useState(false);
  const searchKey = query.trim();
  const key = JSON.stringify([scope, searchKey]);
  const results = searchKey ? (responseKey === key ? items : []) : undefined;

  const status = (() => {
    if (!searchKey) return undefined;
    if (responseKey !== key) return "Searching…";
    if (failed) return "Search could not load. Please try again.";
    return undefined;
  })();

  const changeQuery = (value: string) => {
    setQuery(value);
    setActive(undefined);
  };

  const followLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    const href = event.currentTarget.getAttribute("href");
    if (!href) return;
    onClose();
    void router.navigate({ href });
  };

  const moveActive = (direction: 1 | -1) => {
    const links =
      container.current?.querySelectorAll<HTMLAnchorElement>(
        "[data-omni-link]",
      );
    if (!links?.length) return false;
    const next =
      active === undefined
        ? direction === 1
          ? 0
          : links.length - 1
        : (active + direction + links.length) % links.length;
    setActive(next);
    links[next]?.scrollIntoView({ block: "nearest" });
    container.current?.querySelector("input")?.focus();
  };

  const openActive = (event: globalThis.KeyboardEvent) => {
    if (!(event.target instanceof HTMLInputElement)) return false;
    if (active === undefined) {
      if (window.matchMedia("(pointer: coarse)").matches) event.target.blur();
      return false;
    }
    container.current
      ?.querySelectorAll<HTMLAnchorElement>("[data-omni-link]")
      [active]?.click();
  };

  useKeyboardShortcuts(
    {
      arrowdown: () => moveActive(1),
      arrowup: () => moveActive(-1),
      enter: openActive,
    },
    { allowInInputs: true },
  );

  useEffect(() => {
    container.current?.querySelector("input")?.focus();
  }, []);

  useEffect(() => {
    if (!searchKey) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchOmniContent({
        data: { scope, searchKey },
        signal: controller.signal,
      })
        .then((items) => {
          if (!controller.signal.aborted) {
            setResponseKey(key);
            setItems(items);
            setFailed(false);
            setActive(undefined);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setResponseKey(key);
            setItems([]);
            setFailed(true);
          }
        });
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [scope, searchKey, key]);

  return (
    <div ref={container}>
      <OmniSearchDialog
        results={results}
        status={status}
        searchScope={scope && SCOPE_LABELS[scope]}
        activeIndex={active}
        onSearchValueChange={changeQuery}
        onCloseButtonClick={onClose}
        onLinkClick={followLink}
      />
    </div>
  );
};

export const OmniSearch: FC = () => {
  const { isOpen, open, close } = useDisclose();
  const pageScrollY = useRef(0);
  const isFullPage = isOpen && window.matchMedia("(width < 40rem)").matches;

  useKeyboardShortcuts({
    "mod+k": () => {
      window.dispatchEvent(new Event(GLOBAL_EVENTS.omniSearchOpen));
    },
  });

  useEffect(() => {
    if (!isFullPage) return;
    window.scrollTo(0, 0);
    return () => window.scrollTo(0, pageScrollY.current);
  }, [isFullPage]);

  useEffect(() => {
    const openSearch = () => {
      if (!document.querySelector("[data-omni-page]")) {
        pageScrollY.current = window.scrollY;
      }
      open();
    };
    window.addEventListener(GLOBAL_EVENTS.omniSearchOpen, openSearch);
    window.addEventListener(GLOBAL_EVENTS.omniSearchClose, close);
    return () => {
      window.removeEventListener(GLOBAL_EVENTS.omniSearchOpen, openSearch);
      window.removeEventListener(GLOBAL_EVENTS.omniSearchClose, close);
    };
  }, [open, close]);

  if (isFullPage) {
    return (
      <div data-omni-page>
        <SearchSession onClose={close} />
      </div>
    );
  }

  return (
    <Modal
      open={isOpen}
      onClose={close}
      className={cn(
        "sm:mt-[calc((100dvh-min(38rem,85dvh))/2)]",
        "backdrop:bg-black/40! backdrop:backdrop-blur-sm",
      )}
    >
      {isOpen && <SearchSession onClose={close} />}
    </Modal>
  );
};
