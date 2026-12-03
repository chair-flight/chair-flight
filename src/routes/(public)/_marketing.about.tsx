import { createFileRoute } from "@tanstack/react-router";
import { dedent } from "../../libs/base/dedent";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { PublicFooter } from "../../libs/ui/components/base/public-footer";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const AboutPage: FC = () => (
  <div className="isolate flex min-h-dvh flex-col pt-10">
    <PageBackground1
      className={cn(
        "pointer-events-none fixed inset-x-0 -inset-y-40 -z-1 w-full",
        "h-[calc(100%+20rem)]",
        "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
        "mask-[radial-gradient(ellipse_at_50%_48%,rgb(0_0_0/0.5)_13%,rgb(0_0_0/0.59)_30%,#000_58%)]",
      )}
    />
    <PublicHeader
      showGithubLink
      showThemeButton
      showOmniSearchButton
      breadcrumbs={[{ label: "About" }]}
      className="fixed inset-x-0 top-0 z-10"
    />
    <main
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-2 py-2",
        "sm:py-16",
      )}
    >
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
    </main>
    <PublicFooter
      links={[
        { to: "/", label: "Home" },
        { to: "/blog", label: "Blog" },
        { to: "/terms", label: "Terms" },
        { to: "/privacy", label: "Privacy" },
      ]}
    />
  </div>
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
