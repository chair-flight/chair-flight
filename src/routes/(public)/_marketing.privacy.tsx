import { createFileRoute } from "@tanstack/react-router";
import { dedent } from "../../libs/base/dedent";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { PublicFooter } from "../../libs/ui/components/base/public-footer";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const PrivacyPage: FC = () => (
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
      breadcrumbs={[{ label: "Privacy" }]}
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
          Privacy
        </h1>
        <Markdown className="text-base leading-7">{dedent`
        Last updated: 4 December 2026.

        Chair Flight is built to collect as little as possible. The short version:
        **we do not use tracking or advertising cookies, and we do not sell
        anything**. We do keep some statistical data, such as pages visited and
        tests created, to improve our service.

        ## What we do not do

        - No tracking or advertising cookies.
        - No advertising, and no sharing of data with advertisers.
        - No payments, and no fees of any kind.

        ## What we keep

        Statistics about how the service is used, such as which pages are
        visited and how many tests are created and completed. We use them only to
        improve Chair Flight.

        The [analytics page](/analytics) lists every event we record and the
        data kept with it.

        ## What stays on your device

        Your theme preference and your tests, including the answers you choose,
        are stored in your browser, using local storage. Your theme preference
        and your answers are not part of our statistics. You can remove this
        information at any time by clearing your browser data.

        ## Hosting

        The website is served by a hosting provider, which may process technical
        information such as your IP address in order to deliver pages and keep the
        service secure. We do not use this information to identify you.

        ## Contact

        If you have any question about privacy, write to
        [info@chair-flight.com](mailto:info@chair-flight.com).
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

export const Route = createFileRoute("/(public)/_marketing/privacy")({
  component: PrivacyPage,
  head: () =>
    buildPageHead({
      title: "Privacy · Chair Flight",
      description: "How Chair Flight handles your data.",
      path: "/privacy",
    }),
});
