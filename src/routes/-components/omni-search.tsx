import { isMatch, useMatches, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod/mini";
import { questionBankNameSchema } from "../../libs/core/content/question-bank-name";
import { searchContentIndex } from "../../libs/core/search/search-content-index";
import { getContentSearchIndex } from "../../libs/providers/content-search-index";
import { Modal } from "../../libs/ui/components/base/modal";
import { OmniSearchDialog } from "../../libs/ui/components/base/omni-search-dialog";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { GLOBAL_EVENTS } from "../../libs/ui/utils/global-events";
import type { FC, KeyboardEvent, MouseEvent } from "react";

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
  const router = useRouter();
  const container = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState(initial?.scope);
  const [active, setActive] = useState<number>();
  const [responseKey, setResponseKey] = useState<string>();
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof searchOmniContent>>
  >([]);
  const [failed, setFailed] = useState(false);
  const searchKey = query.trim();
  const key = JSON.stringify([scope, searchKey]);
  const index = initial?.index ?? [];
  const results = searchKey ? (responseKey === key ? items : []) : undefined;
  const status =
    searchKey && responseKey !== key
      ? "Searching…"
      : searchKey && failed
        ? "Search could not load. Please try again."
        : undefined;
  const changeQuery = useCallback((value: string) => {
    setQuery(value);
    setActive(undefined);
  }, []);
  const removeScope = useCallback(() => {
    setScope(undefined);
    setActive(undefined);
    container.current?.querySelector("input")?.focus();
  }, []);
  const followLink = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      event.preventDefault();
      const href = event.currentTarget.getAttribute("href");
      if (!href) return;
      onClose();
      void router.navigate({ href });
    },
    [onClose, router],
  );
  const keyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.nativeEvent.isComposing) return;
      const links =
        container.current?.querySelectorAll<HTMLAnchorElement>(
          "[data-omni-link]",
        );
      if (!links?.length) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const next =
          active === undefined
            ? event.key === "ArrowDown"
              ? 0
              : links.length - 1
            : (active + (event.key === "ArrowDown" ? 1 : -1) + links.length) %
              links.length;
        setActive(next);
        links[next]?.scrollIntoView({ block: "nearest" });
        container.current?.querySelector("input")?.focus();
      } else if (
        event.key === "Enter" &&
        event.target instanceof HTMLInputElement &&
        active !== undefined
      ) {
        event.preventDefault();
        links[active]?.click();
      }
    },
    [active],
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
        index={index}
        results={results}
        status={status}
        searchScope={scope}
        activeIndex={active}
        onSearchValueChange={changeQuery}
        onSearchScopeChange={removeScope}
        onCloseButtonClick={onClose}
        onKeyDown={keyDown}
        onLinkClick={followLink}
      />
    </div>
  );
};

export const OmniSearch: FC = () => {
  const { isOpen, open, close } = useDisclose();
  useEffect(() => {
    const shortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener(GLOBAL_EVENTS.omniSearchOpen, open);
    window.addEventListener(GLOBAL_EVENTS.omniSearchClose, close);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener(GLOBAL_EVENTS.omniSearchOpen, open);
      window.removeEventListener(GLOBAL_EVENTS.omniSearchClose, close);
      window.removeEventListener("keydown", shortcut);
    };
  }, [open, close]);
  return (
    <Modal open={isOpen} onClose={close}>
      {isOpen && <SearchSession onClose={close} />}
    </Modal>
  );
};
