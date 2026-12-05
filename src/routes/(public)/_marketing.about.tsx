import { createFileRoute } from "@tanstack/react-router";
import { dedent } from "../../libs/base/dedent";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageFooter } from "../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const AboutPage: FC = () => (
  <PageContainer type="scroll">
    <PageBackground />
    <PageHeader
      showGithubLink
      showThemeButton
      showOmniSearchButton
      breadcrumbs={[{ label: "About" }]}
      className="fixed inset-x-0 top-0 z-10"
    />
    <PageMain>
      <article
        className={cn(
          "flex flex-col gap-6 rounded-2xl border border-rule bg-paper/85 p-5",
          "backdrop-blur sm:p-10",
        )}
      >
        <h1 className="m-0 text-3xl leading-tight font-bold tracking-tighter sm:text-4xl">
          About
        </h1>
        <Markdown className="text-base leading-7">{dedent`
        Built by students for students.

        Here you will find study materials for your ATPL theory exams, and for
        your 737 or A320 type rating course.

        ## Open source

        The code and the questions are public on
        [GitHub](https://github.com/PupoSDC/chair-flight) under a non-commercial
        licence. If you spot a mistake, or want to contribute a question, open an
        issue or a pull request.

        ## A note of caution

        Chair Flight is a study aid. It is not affiliated with EASA, any airline,
        or any aircraft manufacturer, and it does not replace official training
        material. Always check the official documentation of your aircraft and
        training organisation.
      `}</Markdown>
      </article>
    </PageMain>
    <PageFooter
      links={[
        { to: "/", label: "Home" },
        { to: "/blog", label: "Blog" },
        { to: "/terms", label: "Terms" },
        { to: "/privacy", label: "Privacy" },
      ]}
    />
  </PageContainer>
);

export const Route = createFileRoute("/(public)/_marketing/about")({
  component: AboutPage,
  head: () =>
    buildPageHead({
      title: "About · Chair Flight",
      description:
        "Who is behind Chair Flight, our mission statement and goals.",
      path: "/about",
    }),
});
