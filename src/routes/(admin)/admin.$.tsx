import { createFileRoute, notFound } from "@tanstack/react-router";

// Makes unknown admin addresses match the /admin guard before they 404.
export const Route = createFileRoute("/(admin)/admin/$")({
  loader: () => {
    throw notFound();
  },
});
