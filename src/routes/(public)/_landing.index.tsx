import { createFileRoute, createLink, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useEffect, useState } from "react";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { Button } from "../../libs/ui/components/base/button";
import { Logo } from "../../libs/ui/components/base/logo";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { Typical } from "../../libs/ui/components/elements/typical";
import { BookIcon } from "../../libs/ui/components/icons/book-icon";
import { ChevronRightIcon } from "../../libs/ui/components/icons/chevron-right-icon";
import { ClockIcon } from "../../libs/ui/components/icons/clock-icon";
import { LoginIcon } from "../../libs/ui/components/icons/login-icon";
import { QuestionIcon } from "../../libs/ui/components/icons/question-icon";
import { GraphicPropeller } from "../../libs/ui/components/outlines/graphic-propeller";
import { GraphicTurbofan } from "../../libs/ui/components/outlines/graphic-turbofan";
import { GraphicWing } from "../../libs/ui/components/outlines/graphic-wing";
import { GraphicYoke } from "../../libs/ui/components/outlines/graphic-yoke";
import { cn } from "../../libs/ui/utils/cn";
import { GLOBAL_EVENTS } from "../../libs/ui/utils/global-events";
import type { FC } from "react";

const ButtonLink = createLink(Button);

const getHomePageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const questionBanks = await Promise.all([
      QuestionBanks.get("ppl-a"),
      QuestionBanks.get("atpl-a"),
      QuestionBanks.get("a320"),
      QuestionBanks.get("b737"),
    ]);

    return {
      numberOfQuestionBanks: questionBanks.length,
      numberOfQuestions: questionBanks.reduce(
        (total, questionBank) => total + questionBank.questions.length,
        0,
      ),
    };
  });

const HomePage: FC = () => {
  const data = Route.useLoaderData();
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const handleScroll = (): void => {
      const distance =
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight);
      setAtBottom(distance < 5);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <PageContainer type="scroll" className="overflow-x-clip">
      <div
        className={cn(
          "pointer-events-none absolute inset-0 -z-1",
          "sm:fixed sm:inset-x-0 sm:top-0 sm:h-lvh sm:will-change-transform",
        )}
      />
      <PageBackground
        className={cn(
          "[--glow-left:color-mix(in_srgb,var(--accent)_18%,transparent)]",
          "[--glow-right:color-mix(in_srgb,var(--accent)_14%,transparent)]",
          "bg-[radial-gradient(ellipse_at_5%_15%,var(--glow-left),transparent_55%),radial-gradient(ellipse_at_95%_85%,var(--glow-right),transparent_55%)]",
        )}
      />

      <PageHeader showLoginButton showOmniSearchButton showThemeButton />
      <main
        className={cn(
          "relative flex h-[calc(100svh-7.5rem)] flex-none flex-col",
          "md:min-h-[calc(100svh-6.5625rem)]",
        )}
      >
        <GraphicTurbofan
          className={cn(
            "overflow-visible text-accent opacity-[0.48] max-sm:opacity-[0.38]",
            "absolute top-[5svh] left-1/20 w-[77vmin] -translate-1/2",
            "max-sm:top-[10svh] max-sm:left-[18%] max-sm:w-[66vw]",
          )}
        />
        <GraphicPropeller
          className={cn(
            "overflow-visible text-accent opacity-[0.48] max-sm:opacity-[0.38]",
            "absolute top-[5svh] right-1/20 w-[68vmin] translate-x-1/2",
            "-translate-y-1/2 rotate-28 max-sm:top-[10svh]",
            "max-sm:right-[18%] max-sm:w-[58vw]",
          )}
        />
        <GraphicWing
          className={cn(
            "overflow-visible text-accent opacity-[0.48] max-sm:opacity-[0.38]",
            "absolute bottom-[calc(5svh+(--spacing(15)))] left-1/20 w-[78vmin]",
            "-translate-x-1/2 translate-y-1/2 -rotate-18 max-sm:left-[22%]",
            "max-sm:bottom-[calc(10svh+(--spacing(15)))] max-sm:w-[61vw]",
          )}
        />
        <GraphicYoke
          className={cn(
            "overflow-visible text-accent opacity-[0.48] max-sm:opacity-[0.38]",
            "absolute right-1/20 bottom-[calc(5svh+(--spacing(15)))] w-[63vmin]",
            "translate-1/2 -rotate-12 max-sm:right-[18%] max-sm:w-[58vw]",
            "max-sm:bottom-[calc(10svh+(--spacing(15)))]",
          )}
        />
        <section
          className={cn(
            "relative mx-auto flex w-full max-w-296 flex-1 flex-col",
            "items-center justify-center gap-6 px-4 py-12 text-center",
          )}
        >
          <div>
            <h1
              className={cn(
                "m-0 text-4xl leading-tight font-bold tracking-tighter",
                "md:text-7xl",
              )}
            >
              Chair Flight is <br />
              <Typical
                steps={[
                  "Community Built",
                  2000,
                  "Minimalistic",
                  2000,
                  "Free",
                  2000,
                ]}
                className="inline-block whitespace-nowrap text-brand"
              />
            </h1>
            <p className="m-0 mt-3 text-lg font-semibold md:text-2xl">
              Built by students for students.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ButtonLink to="/question-banks" variant="primary" size="large">
              Start studying
              <ChevronRightIcon />
            </ButtonLink>
            <ButtonLink
              to="/login"
              size="large"
              className="in-data-signed-in:hidden"
            >
              <LoginIcon />
              Log in
            </ButtonLink>
          </div>
        </section>
      </main>
      <footer className="relative shadow-[0_17rem_0_0_var(--paper)]">
        <div>
          <div className="border-t border-rule bg-paper">
            <ul
              className={cn(
                "mx-auto my-0 grid w-full max-w-6xl list-none grid-cols-3",
                "px-2 py-3 sm:py-4",
              )}
            >
              <li
                className={cn(
                  "flex flex-col items-center gap-1 text-center",
                  "sm:flex-row sm:justify-center sm:gap-3",
                )}
              >
                <BookIcon size={20} className="text-muted max-sm:hidden" />
                <span className="font-mono text-lg font-bold md:text-2xl">
                  {data.numberOfQuestionBanks.toLocaleString("en-US")}
                </span>
                <span
                  className={cn(
                    "text-[0.625rem] font-semibold tracking-widest text-muted",
                    "uppercase sm:text-xs",
                  )}
                >
                  Question banks
                </span>
              </li>
              <li
                className={cn(
                  "flex flex-col items-center gap-1 text-center",
                  "sm:flex-row sm:justify-center sm:gap-3",
                )}
              >
                <QuestionIcon size={20} className="text-muted max-sm:hidden" />
                <span className="font-mono text-lg font-bold md:text-2xl">
                  {data.numberOfQuestions.toLocaleString("en-US")}
                </span>
                <span
                  className={cn(
                    "text-[0.625rem] font-semibold tracking-widest text-muted",
                    "uppercase sm:text-xs",
                  )}
                >
                  Questions
                </span>
              </li>
              <li
                className={cn(
                  "flex flex-col items-center gap-1 text-center",
                  "sm:flex-row sm:justify-center sm:gap-3",
                )}
              >
                <ClockIcon size={20} className="text-muted max-sm:hidden" />
                <span className="font-mono text-lg font-bold md:text-2xl">
                  349
                </span>
                <span
                  className={cn(
                    "text-[0.625rem] font-semibold tracking-widest text-muted",
                    "uppercase sm:text-xs",
                  )}
                >
                  Weekly tests
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="bg-paper">
          <div
            className={cn(
              "mx-auto w-full max-w-7xl px-2 sm:px-10",
              "[&_a]:text-muted [&_a]:no-underline",
              "[&_a:hover]:text-accent [&_a:hover]:underline",
            )}
          >
            <div className="flex flex-col gap-6 border-t border-rule py-6 md:flex-row md:py-10">
              <div className="flex flex-col items-start gap-2 max-md:hidden md:flex-1">
                <span className="flex items-center gap-2 text-lg font-bold">
                  <Logo />
                  Chair Flight
                </span>
                <span className="text-sm text-muted">
                  Built by students for students.
                </span>
              </div>
              <div
                className={cn(
                  "grid gap-4 text-sm md:w-2/5 md:grid-cols-2",
                  "max-md:text-center max-md:[&_ul]:justify-center",
                  "[&_h3]:m-0 [&_h3]:mb-2 [&_h3]:text-xs [&_h3]:font-semibold",
                  "[&_h3]:tracking-widest [&_h3]:uppercase",
                  "[&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:p-0",
                  "[&_ul]:gap-5 md:[&_ul]:flex-col md:[&_ul]:gap-1.5",
                )}
              >
                <nav aria-label="Question banks">
                  <h3>Question Banks</h3>
                  <ul>
                    <li>
                      <Link to="/question-banks/atpl-a">ATPL</Link>
                    </li>
                    <li>
                      <Link to="/question-banks/ppl-a">PPL</Link>
                    </li>
                    <li>
                      <Link to="/question-banks/a320">A320</Link>
                    </li>
                    <li>
                      <Link to="/question-banks/b737">B737</Link>
                    </li>
                  </ul>
                </nav>
                <nav aria-label="Learn more">
                  <h3>Learn More</h3>
                  <ul>
                    <li>
                      <Link to="/blog">Blog</Link>
                    </li>
                    <li>
                      <Link to="/about">About us</Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => {
                          window.dispatchEvent(
                            new Event(GLOBAL_EVENTS.omniSearchOpen),
                          );
                        }}
                        className={cn(
                          "cursor-pointer border-0 bg-transparent p-0 text-muted",
                          "[font:inherit] hover:text-accent hover:underline",
                        )}
                      >
                        Search
                      </button>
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
              </div>
            </div>
            <div
              className={cn(
                "flex flex-wrap gap-x-4 gap-y-1 border-t border-rule py-3",
                "text-xs text-muted max-md:justify-center",
              )}
            >
              <span>© {new Date().getFullYear()} Chair Flight</span>
              <Link to="/terms">Terms of service</Link>
              <Link to="/privacy">Privacy</Link>
              <Link to="/analytics">Analytics</Link>
            </div>
          </div>
        </div>
      </footer>
      {atBottom && (
        <div
          className={cn(
            "pointer-events-none fixed inset-x-0 bottom-0 -z-1 h-60 bg-paper",
          )}
        />
      )}
    </PageContainer>
  );
};

export const Route = createFileRoute("/(public)/_landing/")({
  component: HomePage,
  loader: () => getHomePageData(),
  head: () => ({ meta: [{ title: "Chair Flight" }] }),
});
