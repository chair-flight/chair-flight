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
        anything**. You can study without an account. If you create one to
        comment, we keep only what is needed to run it, and you can delete it,
        and your comments, at any time.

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

        An account is optional and only needed to comment and react. You sign
        in with Google, Apple, Microsoft, GitHub or Facebook, and we keep:

        - your email address, used only to run your account and never shown to
          other users;
        - your tag, shown on your comments, which can't be changed for now;
        - the profile picture address your provider shares, shown next to your
          comments;
        - the date you joined.

        We never see or store the password you use with them. Your sign-in
        session is kept in your browser's local storage. Profile pictures are
        loaded directly from that provider, so it receives a request from
        the browser of anyone who sees one.

        ## Comments and reactions

        Every comment is reviewed by a moderator before other users can see
        it. Until then only you and the moderators can read it. We keep your
        comments, whether they were published or rejected, and the reaction you
        left on a comment. Reaction counts are public; who reacted is not.

        ## Deleting your data

        You can delete any of your comments from your
        [profile](/user/profile) or from the question page. A deleted comment
        that others have replied to keeps its place in the thread, shown as
        [deleted], with its text and author removed.

        You can also delete your account from your profile. Your email, tag,
        profile picture, reactions and unpublished comments are removed at once.
        For your published comments you choose to either:

        - **anonymize them**, keeping the text visible with no link to you; or
        - **delete them**, removing them along with the rest of your data.

        We keep account data only while your account exists.

        ## What stays on your device

        Your theme preference and your tests, including the answers you choose,
        are stored in your browser, using local storage. Your theme preference
        and your answers are not part of our statistics. You can remove this
        information at any time by clearing your browser data.

        ## Hosting

        The website is served by a hosting provider, which may process technical
        information such as your IP address in order to deliver pages and keep the
        service secure. We do not use this information to identify you. Accounts
        and comments are stored with our database provider, Supabase.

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
