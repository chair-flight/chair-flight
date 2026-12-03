import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { BackgroundForPublic } from "../../libs/ui/components/backgrounds/background-for-public";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { cn } from "../../libs/ui/utils/cn";
import { useMergedBreadcrumbs } from "../-hooks/use-merged-breadcrumbs";
import { useMergedMatchData } from "../-hooks/use-merged-match-data";
import type { PublicHeaderOptions } from "../../libs/ui/components/base/public-header";

const PublicPage = () => {
  const headerOptions = useMergedMatchData<PublicHeaderOptions>("publicHeader");
  const breadcrumbs = useMergedBreadcrumbs();

  return (
    <div
      className={cn(
        "relative isolate flex h-dvh flex-col overflow-hidden",
        "bg-canvas",
        "bg-[radial-gradient(ellipse_at_5%_15%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_55%),radial-gradient(ellipse_at_95%_85%,color-mix(in_srgb,var(--accent)_14%,transparent),transparent_55%)]",
        "text-ink",
      )}
    >
      <BackgroundForPublic />
      <PublicHeader {...headerOptions} breadcrumbs={breadcrumbs} />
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
};

export const Route = createFileRoute("/(public)/_public")({
  component: PublicPage,
  loader: () => ({
    publicHeader: {
      showBreadcrumbs: false,
      showLogo: true,
      showGithubLink: true,
      showOmniSearchButton: true,
      showThemeButton: true,
    } satisfies PublicHeaderOptions,
  }),
});
