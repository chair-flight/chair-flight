import { getEditDistance } from "./get-edit-distance";
import type {
  ContentSearchIndex,
  ContentSearchResult,
} from "../../schemas/search/content-search-index";

const vocabularies = new WeakMap<ContentSearchIndex, string[]>();

/** The term itself, plus indexed words that are a typo or a plural away. */
const getSpellings = (index: ContentSearchIndex, term: string) => {
  if (term.length < 5 || !/^\p{L}+$/u.test(term)) return [term];
  let words = vocabularies.get(index);
  if (!words) {
    const all = index.flatMap(
      (entry) => entry.searchText.match(/\p{L}+/gu) ?? [],
    );
    words = [...new Set(all)];
    vocabularies.set(index, words);
  }
  const limit = term.length < 8 ? 1 : 2;
  const close = words.filter(
    (word) =>
      word !== term &&
      Math.abs(word.length - term.length) <= limit &&
      getEditDistance(term, word) <= limit,
  );
  return [term, ...close];
};

export const searchContentIndex = ({
  index,
  searchKey,
  scope,
}: {
  index: ContentSearchIndex;
  searchKey: string;
  scope?: string;
}): ContentSearchResult[] => {
  const terms = searchKey.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const spellings = terms.map((term) => getSpellings(index, term));
  const ranked = index
    .filter((entry) => {
      if (scope && entry.scope !== scope) return false;
      if (entry.type !== "chapter" && !entry.type.endsWith("-page")) {
        return spellings.every((options) =>
          options.some((option) => entry.searchText.includes(option)),
        );
      }
      const words = entry.searchText.split(" ");
      return spellings.every((options) =>
        options.some((option) => words.some((word) => word.startsWith(option))),
      );
    })
    .map((entry) => ({
      entry,
      score:
        (entry.type === "chapter" ? 2000 : 0) +
        (entry.type.endsWith("-page") ? 1000 : 0) +
        terms.filter((term) => entry.searchText.includes(term)).length * 5 +
        (entry.id.toLowerCase() === terms.join(" ") ? 100 : 0) +
        terms.filter((term) => entry.id.toLowerCase().includes(term)).length *
          10 +
        Number(entry.text.toLowerCase().includes(terms.join(" "))),
    }))
    .toSorted((a, b) => b.score - a.score);
  const seen = new Set<string>();
  return ranked
    .filter(({ entry }) => {
      const key = `${entry.scope ?? "blog"}:${entry.type}:${entry.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 20)
    .map(({ entry }) => {
      const found = spellings
        .flat()
        .filter((option) => entry.text.toLowerCase().includes(option))
        .toSorted((a, b) => b.length - a.length);
      const positions = found.map((word) =>
        entry.text.toLowerCase().indexOf(word),
      );
      const offset = Math.max(
        0,
        (positions.length ? Math.min(...positions) : 0) - 45,
      );
      const start = offset ? entry.text.lastIndexOf(" ", offset) + 1 : 0;
      return {
        type: entry.type,
        id: entry.id,
        info: entry.info,
        href: entry.href,
        terms: found,
        text:
          (start ? "…" : "") +
          entry.text.slice(start, start + 260) +
          (entry.text.length > start + 260 ? "…" : ""),
      };
    });
};
