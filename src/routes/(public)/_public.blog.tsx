import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(public)/_public/blog")({
  staticData: {
    header: {
      breadcrumb: { label: "Blog", link: { to: "/blog" } },
    },
  },
});
