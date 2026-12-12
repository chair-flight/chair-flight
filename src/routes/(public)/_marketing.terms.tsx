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

const TermsPage: FC = () => (
  <PageContainer type="scroll">
    <PageBackground />
    <PageHeader
      showAccountButton
      showThemeButton
      showOmniSearchButton
      breadcrumbs={[{ label: "Terms of service" }]}
    />
    <PageMain>
      <article
        className={cn(
          "flex flex-col gap-6 rounded-2xl border border-rule bg-paper/85 p-5",
          "backdrop-blur sm:p-10",
        )}
      >
        <h1 className="m-0 text-3xl leading-tight font-bold tracking-tighter sm:text-4xl">
          Terms of service
        </h1>
        <Markdown className="text-base leading-7">{dedent`
        Last updated: 11 December 2026.

        Please read these terms carefully before using Chair Flight. By using
        the website you agree to them.

        There are two ways to use Chair Flight:

        - **As a visitor**, without an account. Part 1 applies to you.
        - **As a signed-in user**, with an account. Parts 1 and 2 apply to you.

        Part 3 explains how we handle personal data under the EU General Data
        Protection Regulation (GDPR), for everyone.

        ## Part 1: Using Chair Flight

        ### Who we are

        Chair Flight is an open source project run by its maintainers, based
        in the European Union. You can reach us at
        [info@chair-flight.com](mailto:info@chair-flight.com).

        ### Use of the service

        You may use the public part of Chair Flight free of charge, without an
        account, for personal study and for any other lawful purpose.

        Please do not attack the service, overload it with automated requests,
        or try to access anything that is not meant to be public. The project
        is developed in the open: if you want to read our code or download our
        content, get it from
        [GitHub](https://github.com/chair-flight/chair-flight) instead.

        ### Educational purposes only

        The questions, explanations and notes are provided to help you study.
        They may contain mistakes or be out of date. They are not approved
        training material and must never be used for operational decisions or
        as a replacement for official documentation, manuals or instruction.

        ### Licence and contributions

        The source code and content are published on
        [GitHub](https://github.com/chair-flight/chair-flight) under the
        [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/).
        You may read, study, run and modify the project for non-commercial
        purposes, and you are welcome to contribute.

        You may not take the project and host it as your own service, republish
        it, or add paid features, advertising or any other form of monetisation
        to it. Any commercial use requires our written permission.

        By contributing to the project you agree that your contribution may
        be distributed under the same licence.

        ### Trademarks

        Airbus, Boeing, EASA and any other names mentioned belong to their
        respective owners. Chair Flight is not affiliated with, or endorsed by,
        any of them.

        ### No warranty

        The service is provided "as is" and "as available", without warranties
        of any kind. We do not guarantee that it will be accurate,
        uninterrupted or error free, nor that it will help you pass any exam.

        ### Limitation of liability

        To the fullest extent permitted by law, the maintainers and contributors
        of Chair Flight are not liable for any loss or damage arising from the
        use of, or the inability to use, the service. Nothing in these terms
        limits any liability that cannot be limited under the law that applies
        to you.

        ## Part 2: Your account

        ### Creating an account

        An account is optional. You create one with an email address and
        password, or by signing in with Google. You are responsible for what happens under
        your account. Please keep to one account per person.

        ### Account features and future subscriptions

        Signing in unlocks features that are not available to visitors. Today
        all of them are free. In the future, some of these features may only
        be offered as part of a paid subscription. Until then, you are
        effectively using a free subscription.

        If we introduce a paid subscription:

        - we will tell you in advance, and explain which features it covers;
        - you will never be charged unless you choose to subscribe;
        - the public part of Chair Flight, described in Part 1, stays free.

        ### More data, to power your features

        Signed-in users are monitored much more closely than visitors. To give
        you features such as progress tracking and personal statistics, we
        record your activity and link it to your account: for example the
        tests you take, the answers you choose, your results and how you use
        the service over time. We also use this data, in aggregate, to improve
        Chair Flight. Part 3 and the [privacy page](/privacy) explain what we
        keep and the rights you have over it.

        ### Your user name and conduct

        Your user name may be visible to other users. Do not pick one that
        impersonates someone else, or that is offensive or misleading. We may
        change such a user name, and we may suspend or delete accounts that
        break these terms.

        ### Deleting your account

        You can delete your account at any time from your
        [profile](/user/profile). Deleting it removes your account and the data
        linked to it, and cannot be undone. If you cannot sign in, write to
        [info@chair-flight.com](mailto:info@chair-flight.com) and we will
        delete it for you.

        ## Part 3: Your data and the GDPR

        ### Data controller

        Chair Flight is run from the European Union, so the GDPR applies to all
        personal data we handle. The maintainers of Chair Flight are the data
        controller. For any data protection question, write to
        [info@chair-flight.com](mailto:info@chair-flight.com).

        ### What we process, and why

        - **Visitors:** anonymous usage statistics, which we keep because we
          have a legitimate interest in improving the service, and technical
          data such as IP addresses, processed by our hosting provider to
          deliver pages and keep the service secure.
        - **Signed-in users:** in addition, your user name, email address,
          sign-in details, and the activity linked
          to your account. We process
          these to provide the account and its features to you, as agreed in
          these terms.

        We do not sell personal data, and we do not use it for advertising.

        ### Who processes your data for us

        We rely on a small number of service providers: our hosting provider,
        our database provider (Supabase), and Google if you sign in with it.
        They only process your data on our behalf, or under their own privacy
        policies for sign-in. Your account data and our usage statistics are
        stored in the European Union. If another provider processes data
        outside the European Economic Area, it is protected by the safeguards
        the GDPR requires.

        ### How long we keep it

        Account data is kept for as long as your account exists, and is
        deleted when you delete your account. Usage statistics are anonymous
        and may be kept indefinitely.

        ### Your rights

        Under the GDPR you have the right to:

        - access the personal data we hold about you;
        - have it corrected if it is wrong;
        - have it deleted;
        - restrict or object to how we process it;
        - receive a copy of it in a portable format.

        To use any of these rights, write to
        [info@chair-flight.com](mailto:info@chair-flight.com). We will reply
        within one month. You also have the right to complain to the data
        protection authority in your country.

        ## Changes to these terms

        We may update these terms from time to time. The date at the top shows
        when they last changed. If a change materially affects signed-in users,
        we will tell you before it takes effect. Questions can be sent to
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

export const Route = createFileRoute("/(public)/_marketing/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      { title: "Terms of service · Chair Flight" },
      {
        name: "description",
        content: "The terms of service for using Chair Flight.",
      },
    ],
  }),
});
