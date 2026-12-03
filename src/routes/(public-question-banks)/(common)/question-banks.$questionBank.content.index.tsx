import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank/content/",
)({
  beforeLoad: ({ params }) => {
    throw redirect({
      href: `/question-banks/${params.questionBank}`,
      replace: true,
    });
  },
});
