/// <reference types="vite/client" />

import figtree400 from "@fontsource/figtree/files/figtree-latin-400-normal.woff2?url";
import figtree500 from "@fontsource/figtree/files/figtree-latin-500-normal.woff2?url";
import figtree600 from "@fontsource/figtree/files/figtree-latin-600-normal.woff2?url";
import figtree700 from "@fontsource/figtree/files/figtree-latin-700-normal.woff2?url";
import {
  createRootRoute,
  HeadContent,
  ScriptOnce,
  Scripts,
} from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster } from "../libs/ui/components/base/toaster";
import { buildPageHead } from "../libs/ui/utils/build-page-head";
import { THEME_SCRIPT } from "../libs/ui/utils/theme";
import { OmniSearch } from "./-components/omni-search";
import { NotFoundPage } from "./-error-pages/404";
import { ErrorPage } from "./-error-pages/500";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";

const RootDocument = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{THEME_SCRIPT}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        {children}
        <Toaster />
        <Scripts />
        <Analytics />
        <SpeedInsights />
        <OmniSearch />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  shellComponent: RootDocument,
  errorComponent: ErrorPage,
  notFoundComponent: NotFoundPage,
  staticData: {
    omniSearch: {
      index: [
        {
          section: "ATPL Theory",
          items: [
            {
              text: "Browse subjects",
              href: "/question-banks/atpl_a/content",
            },
            {
              text: "Learning Objectives",
              href: "/question-banks/atpl_a/learning-objectives",
            },
            {
              text: "Your Tests",
              href: "/question-banks/atpl_a/tests",
            },
            {
              text: "Create a test",
              href: "/question-banks/atpl_a/tests/new",
            },
          ],
        },
        {
          section: "PPL Theory",
          items: [
            {
              text: "Browse subjects",
              href: "/question-banks/ppl_a/content",
            },
            {
              text: "Learning Objectives",
              href: "/question-banks/ppl_a/learning-objectives",
            },
            {
              text: "Your Tests",
              href: "/question-banks/ppl_a/tests",
            },
            {
              text: "Create a test",
              href: "/question-banks/ppl_a/tests/new",
            },
          ],
        },
        {
          section: "Boeing 737",
          items: [
            {
              text: "Browse content",
              href: "/question-banks/b737/content",
            },
            {
              text: "Your Tests",
              href: "/question-banks/b737/tests",
            },
            {
              text: "Create a test",
              href: "/question-banks/b737/tests/new",
            },
          ],
        },
        {
          section: "Airbus A320",
          items: [
            {
              text: "Browse content",
              href: "/question-banks/a320/content",
            },
            {
              text: "Your Tests",
              href: "/question-banks/a320/tests",
            },
            {
              text: "Create a test",
              href: "/question-banks/a320/tests/new",
            },
          ],
        },
        {
          section: "Chair Flight",
          items: [
            { text: "Home", href: "/" },
            { text: "Blog", href: "/blog" },
            { text: "About", href: "/about" },
            { text: "Privacy", href: "/privacy" },
            { text: "Terms of service", href: "/terms" },
          ],
        },
        {
          section: "Blog",
          items: [
            {
              text: "We are back.",
              href: "/blog/006-we-are-back",
            },
            {
              text: "New A320 Question Bank!",
              href: "/blog/005-new-a320-question-bank",
            },
            {
              text: "We refactored our Web App!",
              href: "/blog/004-webapp-redesign",
            },
            {
              text: "Introducing Our New 737 Type Rating Theory Question Bank",
              href: "/blog/003-new-737-question-bank",
            },
            {
              text: "Welcome to Chair Flight Blog!",
              href: "/blog/001-welcome-to-chair-flight-blog",
            },
          ],
        },
      ],
    },
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      ...buildPageHead({ title: "Chair Flight" }).meta,
      { name: "theme-color", content: "#0b6bcb" },
    ],
    links: [
      ...[figtree400, figtree500, figtree600, figtree700].map((href) => {
        return {
          rel: "preload",
          href,
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous" as const,
        };
      }),
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
});
