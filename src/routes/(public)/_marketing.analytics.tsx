import { createFileRoute } from "@tanstack/react-router";
import { dedent } from "../../libs/base/dedent";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { PublicFooter } from "../../libs/ui/components/base/public-footer";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import { buildPageHead } from "../-utils/build-page-head";
import type { FC } from "react";

const AnalyticsPage: FC = () => (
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
      breadcrumbs={[{ label: "Analytics" }]}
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
          Analytics
        </h1>
        <Markdown className="text-base leading-7">{dedent`
        Last updated: 4 December 2026.

        This page lists the events Chair Flight records and the data kept with
        each of them. We use them only to improve the service. None of the test
        events includes your name, your email address or any other user
        identifier. Each one is stored together with the time we received it.
      `}</Markdown>
        <div className="overflow-x-auto">
          <table
            className={cn(
              "w-full min-w-xl border-collapse text-sm text-ink/80",
              "[&_:is(th,td)]:border [&_:is(th,td)]:border-rule",
              "[&_:is(th,td)]:p-2 [&_:is(th,td)]:text-left",
              "[&_:is(th,td)]:align-top [&_th]:text-ink",
              "[&_:is(code,pre)]:text-xs",
            )}
          >
            <thead>
              <tr>
                <th>Event</th>
                <th>Data</th>
                <th>What we keep</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  name: "created-test",
                  data: {
                    testId: "string",
                    createdAtEpochMs: "number",
                    questionBank: "string",
                    mode: "exam | study",
                    subject: "string | null",
                    learningObjectiveIds: "string[]",
                    numberOfQuestions: "number",
                    durationInMs: "number",
                  },
                  description:
                    "Sent when you create a test: a random test identifier, the time, the question bank, the mode, the subject or chapter (nothing if the test covers all chapters), the learning objectives you selected, the number of questions and the time limit.",
                },
                {
                  name: "finished-test",
                  data: { testId: "string", score: "number" },
                  description:
                    "Sent when you finish a test: the test identifier and your score. Your individual answers are not sent.",
                },
                {
                  name: "error",
                  data: { message: "string", event: "unknown" },
                  description:
                    "Recorded when an event is invalid: what was wrong with it and a copy of the event as we received it.",
                },
              ].map(({ name, data, description }) => (
                <tr key={name}>
                  <td className="whitespace-nowrap">
                    <code>{name}</code>
                  </td>
                  <td>
                    <pre className="m-0 font-mono leading-5">
                      {JSON.stringify(data, null, 2)}
                    </pre>
                  </td>
                  <td className="leading-6">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Markdown className="text-base leading-7">{dedent`
        ## Page visits

        We use Vercel Web Analytics, provided by our hosting provider, to count
        visits. For each page view it can record the time, the page address, the
        referring site, campaign tags in the address, your country, region and
        city, and your type of device, operating system and browser. To tell
        visitors apart it uses a hash created from the incoming request, and a
        visitor session is discarded after 24 hours. It does not use third-party
        cookies.
      `}</Markdown>
      </article>
    </main>
    <PublicFooter
      links={[
        { to: "/", label: "Home" },
        { to: "/blog", label: "Blog" },
        { to: "/terms", label: "Terms" },
        { to: "/privacy", label: "Privacy" },
        { to: "/analytics", label: "Analytics" },
      ]}
    />
  </div>
);

export const Route = createFileRoute("/(public)/_marketing/analytics")({
  component: AnalyticsPage,
  head: () =>
    buildPageHead({
      title: "Analytics · Chair Flight",
      description: "The events Chair Flight records and the data kept.",
      path: "/analytics",
    }),
});
