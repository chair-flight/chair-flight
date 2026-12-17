/// <reference types="vite/client" />

import figtree400 from "@fontsource/figtree/files/figtree-latin-400-normal.woff2?url";
import figtree500 from "@fontsource/figtree/files/figtree-latin-500-normal.woff2?url";
import figtree600 from "@fontsource/figtree/files/figtree-latin-600-normal.woff2?url";
import figtree700 from "@fontsource/figtree/files/figtree-latin-700-normal.woff2?url";
import {
  createRootRoute,
  type ErrorRouteComponent,
  HeadContent,
  ScriptOnce,
  Scripts,
} from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster } from "../libs/ui/components/base/toaster";
import { THEME_SCRIPT } from "../libs/ui/utils/theme-script";
import { getCurrentUser } from "./-server/server-functions/get-current-user";
import { OmniSearch } from "./-ui/components/omni-search";
import { UnauthorizedPage } from "./-ui/error-pages/401";
import { ForbiddenPage } from "./-ui/error-pages/403";
import { NotFoundPage } from "./-ui/error-pages/404";
import { ErrorPage } from "./-ui/error-pages/500";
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

export const ErrorComponent: ErrorRouteComponent = ({ error, reset }) => {
  const message = error instanceof Error ? error.message : undefined;
  if (message === "Unauthorized") return <UnauthorizedPage />;
  if (message === "Forbidden") return <ForbiddenPage />;
  return <ErrorPage error={error} reset={reset} />;
};

export const Route = createRootRoute({
  shellComponent: RootDocument,
  beforeLoad: async () => ({
    user: await getCurrentUser().catch(() => null),
  }),
  errorComponent: ErrorComponent,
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
