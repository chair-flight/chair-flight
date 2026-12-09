import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a",
)({
  staticData: { omniSearch: { scope: "atpl-a" } },
  component: Outlet,
});
