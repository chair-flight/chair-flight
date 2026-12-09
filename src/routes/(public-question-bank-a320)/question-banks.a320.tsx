import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/(public-question-bank-a320)/question-banks/a320",
)({
  staticData: { omniSearch: { scope: "a320" } },
  component: Outlet,
});
