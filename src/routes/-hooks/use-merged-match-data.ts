import { useMatches } from "@tanstack/react-router";

export const useMergedMatchData = <T extends object>(key: string) => {
  const merged = useMatches({
    select: (matches): object => {
      const overrides = matches.map(
        (match) =>
          (match.loaderData as Record<string, object> | undefined)?.[key],
      );
      return Object.assign({}, ...overrides);
    },
  });

  return merged as Partial<T>;
};
