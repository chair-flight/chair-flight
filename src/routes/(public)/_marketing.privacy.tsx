import { createFileRoute } from "@tanstack/react-router";
import { dedent } from "../../libs/base/dedent";
import { Markdown } from "../../libs/ui/components/base/markdown";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageFooter } from "../../libs/ui/components/base/page-footer";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import type { FC } from "react";

const PrivacyPage: FC = () => (
  <PageContainer type="scroll">
    <PageBackground />
    <PageHeader
      showLoginButton
      showThemeButton
      showOmniSearchButton
      breadcrumbs={[{ label: "Privacy" }]}
    />
    <PageMain>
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
        Last updated: 10 December 2026.

        Chair Flight is built to collect as little as possible. The short version:
        **we do not use tracking or advertising cookies, and we do not sell
        anything**. You can study without an account. If you create one, we keep
        only what is needed to run it, and you can delete it at any time.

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

        ## Accounts

        An account is optional. You sign in with Google or Apple, and we keep:

        - your email address, used only to run your account and never shown to
          other users;
        - your tag, which is your public name and can't be changed for now;
        - the profile picture address your provider shares;
        - the date you joined.

        We never see or store the password you use with them. Your sign-in
        session is kept in cookies, used only to keep you logged in. Your profile picture
        is loaded directly from that provider, so it receives a request from
        your browser.

        ## Deleting your data

        You can delete your account from your [profile](/user/profile). Your
        email, tag and profile picture are removed at once. We keep account
        data only while your account exists.

        ## What stays on your device

        Your theme preference and your tests, including the answers you choose,
        are stored in your browser, using local storage. Your theme preference
        and your answers are not part of our statistics. You can remove this
        information at any time by clearing your browser data.

        ## Hosting

        The website is served by a hosting provider, which may process technical
        information such as your IP address in order to deliver pages and keep the
        service secure. We do not use this information to identify you. Accounts
        are stored with our database provider, Supabase.

        ## Contact

        If you have any question about privacy, or want us to remove your data
        for you, write to
        [info@chair-flight.com](mailto:info@chair-flight.com).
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

export const Route = createFileRoute("/(public)/_marketing/privacy")({
  component: PrivacyPage,
  head: () => ({
    meta: [
      { title: "Privacy · Chair Flight" },
      { name: "description", content: "How Chair Flight handles your data." },
    ],
  }),
});
