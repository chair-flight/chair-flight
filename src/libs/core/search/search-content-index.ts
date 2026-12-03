import type {
  ContentSearchIndex,
  ContentSearchResult,
} from "../../schemas/app/content-search-index";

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
  const ranked = index
    .filter(
      (entry) =>
        (!scope || entry.scope === scope) &&
        terms.every((term) => entry.searchText.includes(term)),
    )
    .map((entry) => ({
      entry,
      score:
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
      const positions = terms
        .map((term) => entry.text.toLowerCase().indexOf(term))
        .filter((position) => position >= 0);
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
        terms,
        text:
          (start ? "…" : "") +
          entry.text.slice(start, start + 260) +
          (entry.text.length > start + 260 ? "…" : ""),
      };
    });
};
