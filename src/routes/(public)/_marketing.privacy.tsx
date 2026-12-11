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
      showAccountButton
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
        Last updated: 11 December 2026.

        Chair Flight is built to collect as little as possible. The short version:
        **we do not use tracking or advertising cookies, and we do not sell
        anything**. You can study without an account. If you create one, we keep
        only what is needed to run it, and we delete it whenever you ask.

        ## What we do not do

        - No tracking or advertising cookies.
        - No advertising, and no sharing of data with advertisers.
        - No selling of your data, to anyone.
        - No payments, and no fees of any kind.

        ## Usage statistics

        We count how the service is used, such as which pages are visited and
        how many tests are created and completed. We use these numbers only to
        improve Chair Flight. They are not linked to your account, and are
        recorded the same way whether you are signed in or not.

        The [analytics page](/analytics) lists every event we record and the
        data kept with it.

        ## Accounts

        An account is optional: everything you can study today works without
        one. You can create one with an email address and password, or by signing
        in with Google.

        We keep:

        - your user name, which other users may see;
        - the date you joined and when you last signed in;
        - your email address, used only to run your account, for example to
          confirm it or reset your password. It is never shown to other users;
        - with an email address and password: your password, stored only in a
          scrambled (hashed) form;
        - with Google: nothing more. We never see or store your Google
          password.

        Google may also share basic profile details, such as your name. We do
        not use or display them.

        ## Cookies

        We only set cookies when you sign in, and only to keep you signed in:

        - a session cookie, which proves to our servers who you are;
        - a small marker that tells the site you are signed in, kept for up to
          400 days or until you sign out;
        - a temporary cookie, kept for up to an hour, that remembers which page to
          take you back to after signing in.

        None of them are used for tracking or advertising, and none are shared
        with anyone else.

        ## What stays on your device

        Your theme preference and your tests, including the answers you choose,
        are stored in your browser, using local storage. You can remove them at
        any time by clearing your browser data.

        ## Deleting your account

        To delete your account, write to
        [info@chair-flight.com](mailto:info@chair-flight.com) with your user
        name, from the email address of the account. We
        delete your user name, sign-in details and any email address we hold. Usage statistics are not linked to your account,
        so they are not affected. We keep account data only while your account
        exists.

        ## Who else handles your data

        - **Our hosting provider** serves the website. It may process technical
          information such as your IP address in order to deliver pages and
          keep the service secure. We do not use this information to identify
          you.
        - **Supabase**, our database provider, stores your account and our
          usage statistics.
        - **Google** handles the sign-in if you choose to use it, under its own
          privacy policy.

        ## Changes

        If we change how we handle your data, we will update this page and the
        date at the top.

        ## Contact

        If you have any question about privacy, write to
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
