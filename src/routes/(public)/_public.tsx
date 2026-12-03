import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Logo } from "../../libs/ui/components/base/logo";
import { PublicHeader } from "../../libs/ui/components/base/public-header";
import { cn } from "../../libs/ui/utils/cn";
import { useMergedBreadcrumbs } from "../-hooks/use-merged-breadcrumbs";
import { useMergedMatchData } from "../-hooks/use-merged-match-data";
import type { PublicHeaderOptions } from "../../libs/ui/components/base/public-header";

const PublicPage = () => {
  const headerOptions = useMergedMatchData<PublicHeaderOptions>("publicHeader");
  const breadcrumbs = useMergedBreadcrumbs();

  return (
    <>
      <PublicHeader
        {...headerOptions}
        breadcrumbs={breadcrumbs}
        className="fixed top-0 left-0 right-0 z-10"
      />
      <main className="isolate">
        <div className="[clip-path:inset(-100vh_0_0_0)]">
          <Outlet />
        </div>
        <footer className="flex-none border-t border-rule bg-canvas">
          <div
            className={cn(
              "mx-auto grid w-full max-w-4xl grid-cols-2 gap-6 px-4 py-8",
              "text-sm md:grid-cols-4",
              "[&_a]:text-muted [&_a]:no-underline",
              "[&_a:hover]:text-accent [&_a:hover]:underline",
              "[&_h3]:m-0 [&_h3]:mb-2 [&_h3]:text-xs [&_h3]:font-semibold",
              "[&_h3]:tracking-widest [&_h3]:uppercase",
              "[&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:flex-col",
              "[&_ul]:gap-1.5 [&_ul]:p-0",
            )}
          >
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-2 font-semibold">
                <Logo />
                Chair Flight
              </span>
              <span className="text-xs text-muted">
                Built by students for students.
              </span>
            </div>
            <nav aria-label="Modules">
              <h3>Modules</h3>
              <ul>
                <li>
                  <Link to="/question-banks/atpl_a">ATPL</Link>
                </li>
                <li>
                  <Link to="/question-banks/ppl_a">PPL</Link>
                </li>
                <li>
                  <Link to="/question-banks/a320">A320</Link>
                </li>
                <li>
                  <Link to="/question-banks/b737">B737</Link>
                </li>
              </ul>
            </nav>
            <nav aria-label="Chair Flight">
              <h3>Chair Flight</h3>
              <ul>
                <li>
                  <Link to="/about">About us</Link>
                </li>
                <li>
                  <Link to="/blog">Blog</Link>
                </li>
                <li>
                  <a
                    href="https://github.com/chair-flight/chair-flight"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </nav>
            <nav aria-label="Legal">
              <h3>Legal</h3>
              <ul>
                <li>
                  <Link to="/terms">Terms of service</Link>
                </li>
                <li>
                  <Link to="/privacy">Privacy</Link>
                </li>
              </ul>
            </nav>
          </div>
        </footer>
      </main>
    </>
  );
};

export const Route = createFileRoute("/(public)/_public")({
  component: PublicPage,
  loader: () => ({
    publicHeader: {
      maxSize: "6xl",
      showBreadcrumbs: false,
      showLogo: true,
      showGithubLink: true,
      showOmniSearchButton: true,
      showThemeButton: true,
    } satisfies PublicHeaderOptions,
  }),
});
