import { isMatch, useMatches } from "@tanstack/react-router";
import type { Breadcrumb } from "../../libs/ui/components/base/breadcrumbs";

export const useMergedBreadcrumbs = () =>
  useMatches({
    select: (matches) => {
      const items = matches.flatMap<Breadcrumb>((match) =>
        isMatch(match, "loaderData.breadcrumbs") && match.loaderData
          ? (match.loaderData.breadcrumbs as Breadcrumb[])
          : [],
      );
      return items.map<Breadcrumb>((item, index) =>
        index === items.length - 1 ? { ...item, link: undefined } : item,
      );
    },
  });
