import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/(public-question-bank-ppl-a)/question-banks/ppl-a",
)({
  staticData: { omniSearch: { scope: "ppl-a" } },
  component: Outlet,
});
