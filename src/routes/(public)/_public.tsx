import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { BackgroundForPublic } from "../../libs/ui/components/backgrounds/background-for-public";
import { cn } from "../../libs/ui/utils/cn";
import { PublicHeader } from "../-components/public-header";

const PublicPage = () => (
  <div
    className={cn(
      "relative isolate flex h-dvh flex-col overflow-hidden",
      "bg-canvas",
      "bg-[radial-gradient(ellipse_at_5%_15%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_55%),radial-gradient(ellipse_at_95%_85%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent_55%)]",
      "text-ink",
    )}
  >
    <BackgroundForPublic />
    <PublicHeader />
    <main
      data-scroll-reset
      className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <Outlet />
      <footer
        className={cn(
          "flex flex-none justify-center gap-5 px-4 py-4 text-xs",
          "[&>a]:no-underline [&>a]:hover:underline [&>a]:text-accent",
        )}
      >
        <Link to="/about">About</Link>
        <Link to="/terms">Terms of service</Link>
        <Link to="/privacy">Privacy</Link>
      </footer>
    </main>
  </div>
);

export const Route = createFileRoute("/(public)/_public")({
  component: PublicPage,
  staticData: {
    header: {
      showLogo: true,
      showGithubLink: true,
      showOmniSearchButton: true,
      showThemeButton: true,
    },
  },
});
