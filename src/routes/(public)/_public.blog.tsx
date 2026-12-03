import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import type { FC } from "react";
import type { Breadcrumb } from "../../libs/ui/components/base/breadcrumbs";
import type { PublicHeaderOptions } from "../../libs/ui/components/base/public-header";

const BlogLayout: FC = () => (
  <>
    <PageBackground1
      className={cn(
        "pointer-events-none fixed inset-0 -z-1 size-full",
        "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
        "mask-[radial-gradient(ellipse_at_50%_48%,rgb(0_0_0/0.5)_13%,rgb(0_0_0/0.59)_30%,#000_58%)]",
      )}
    />
    <Outlet />
  </>
);

export const Route = createFileRoute("/(public)/_public/blog")({
  component: BlogLayout,
  loader: () => ({
    publicHeader: { showBreadcrumbs: true } satisfies PublicHeaderOptions,
    breadcrumbs: [
      { label: "Blog", link: { to: "/blog" } },
    ] satisfies Breadcrumb[],
  }),
});
