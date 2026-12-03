import { createFileRoute } from "@tanstack/react-router";
import type { Breadcrumb } from "../../libs/ui/components/base/breadcrumbs";
import type { PublicHeaderOptions } from "../../libs/ui/components/base/public-header";

export const Route = createFileRoute("/(public)/_public/blog")({
  loader: () => ({
    publicHeader: { showBreadcrumbs: true } satisfies PublicHeaderOptions,
    breadcrumbs: [
      { label: "Blog", link: { to: "/blog" } },
    ] satisfies Breadcrumb[],
  }),
});
