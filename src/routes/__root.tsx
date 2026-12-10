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
  useLoaderData,
} from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster } from "../libs/ui/components/base/toaster";
import { THEME_SCRIPT } from "../libs/ui/utils/theme";
import { AccountCard } from "./-components/account-card";
import { OmniSearch } from "./-components/omni-search";
import { NotFoundPage } from "./-error-pages/404";
import { ErrorPage } from "./-error-pages/500";
import { getCurrentUser } from "./-server-functions/get-current-user";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";

const RootDocument = ({ children }: { children: ReactNode }) => {
  const user = useLoaderData({ from: "__root__" });

  return (
    <html
      lang="en"
      data-signed-in={user ? "" : undefined}
      suppressHydrationWarning
    >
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
        <AccountCard />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  shellComponent: RootDocument,
  loader: () => getCurrentUser().catch(() => null),
  staleTime: Number.POSITIVE_INFINITY,
  errorComponent: ErrorPage,
  notFoundComponent: NotFoundPage,
  head: ({ matches }) => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      {
        title: "Chair Flight",
      },
      {
        name: "description",
        content:
          "Chair Flight is a community driven aviation question bank built by students for students.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Chair Flight" },
      {
        property: "og:url",
        content: `https://www.chair-flight.com${matches.at(-1)?.pathname}`,
      },
      {
        property: "og:image",
        content: "https://www.chair-flight.com/images/social/chair-flight.png",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
      {
        name: "twitter:image",
        content: "https://www.chair-flight.com/images/social/chair-flight.png",
      },
      {
        name: "theme-color",
        content: "#0b6bcb",
      },
    ],
    links: [
      {
        rel: "canonical",
        href: `https://www.chair-flight.com${matches.at(-1)?.pathname}`,
      },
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
