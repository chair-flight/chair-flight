import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/(public-question-bank-b737)/question-banks/b737",
)({
  staticData: { omniSearch: { scope: "b737" } },
  component: Outlet,
});
