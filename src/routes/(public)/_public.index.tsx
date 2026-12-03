import { createFileRoute, createLink, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useCallback, useState } from "react";
import { dedent } from "../../libs/base/dedent";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { AnimatedBackground } from "../../libs/ui/components/base/animated-background";
import { Button } from "../../libs/ui/components/base/button";
import { CardWithOutline } from "../../libs/ui/components/base/card-with-outline";
import { VariantsDemoAndsButtons } from "../../libs/ui/components/base/variants-demo-ands-buttons";
import { VariantsDemoStack } from "../../libs/ui/components/base/variants-demo-stack";
import { Typical } from "../../libs/ui/components/elements/typical";
import { BookIcon } from "../../libs/ui/components/icons/book-icon";
import { ChevronRightIcon } from "../../libs/ui/components/icons/chevron-right-icon";
import { ClockIcon } from "../../libs/ui/components/icons/clock-icon";
import { GithubIcon } from "../../libs/ui/components/icons/github-icon";
import { QuestionIcon } from "../../libs/ui/components/icons/question-icon";
import { GraphicAirplaneAirbus320Side } from "../../libs/ui/components/outlines/graphic-airplane-airbus-320-side";
import { GraphicAirplaneBoeing737Side } from "../../libs/ui/components/outlines/graphic-airplane-boeing-737-side";
import { GraphicAirplaneCessna172Side } from "../../libs/ui/components/outlines/graphic-airplane-cessna-172-side";
import { GraphicAirplaneTecnamP2006tSide } from "../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { GraphicPropeller } from "../../libs/ui/components/outlines/graphic-propeller";
import { GraphicTurbofan } from "../../libs/ui/components/outlines/graphic-turbofan";
import { GraphicWing } from "../../libs/ui/components/outlines/graphic-wing";
import { GraphicYoke } from "../../libs/ui/components/outlines/graphic-yoke";
import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { buildPageHead } from "../../libs/ui/utils/build-page-head";
import { cn } from "../../libs/ui/utils/cn";
import type { FC } from "react";
import type { PublicHeaderOptions } from "../../libs/ui/components/base/public-header";

const ButtonLink = createLink(Button);

const getHomePageData = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const ppl = await QuestionBanks.get("ppl_a");
    const atpl = await QuestionBanks.get("atpl_a");
    const a320 = await QuestionBanks.get("a320");
    const b737 = await QuestionBanks.get("b737");

    return {
      numberOfQuestions:
        ppl.questions.length +
        atpl.questions.length +
        a320.questions.length +
        b737.questions.length,
      questionBanks: {
        ppl: {
          shortTitle: ppl.shortTitle,
          subtitle: ppl.subtitle,
          numberOfQuestions: ppl.questions.length,
        },
        atpl: {
          shortTitle: atpl.shortTitle,
          subtitle: atpl.subtitle,
          numberOfQuestions: atpl.questions.length,
        },
        a320: {
          shortTitle: a320.shortTitle,
          subtitle: a320.subtitle,
          numberOfQuestions: a320.questions.length,
        },
        b737: {
          shortTitle: b737.shortTitle,
          subtitle: b737.subtitle,
          numberOfQuestions: b737.questions.length,
        },
      },
      demoQuestions: {
        id: "QQGZI",
        variants: [
          {
            question: dedent`
              When an aircraft on a **westerly heading** in the
              **northern hemisphere** **accelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **anti-clockwise**, indicating an apparent turn
              towards the **north**.
            `,
            heading: "westerly" as const,
            hemisphere: "northern" as const,
            speed: "accelerate" as const,
          },
          {
            question: dedent`
              When an aircraft on a **westerly heading** in the
              **northern hemisphere** **decelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
            turn its card **clockwise**, indicating an apparent turn towards the
            **south**.
          `,
            heading: "westerly" as const,
            hemisphere: "northern" as const,
            speed: "decelerate" as const,
          },
          {
            question: dedent`
              When an aircraft on a **westerly heading** in the
              **southern hemisphere** **accelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **clockwise**, indicating an apparent turn towards the
              **south**.
            `,
            heading: "westerly" as const,
            hemisphere: "southern" as const,
            speed: "accelerate" as const,
          },
          {
            question: dedent`
            When an aircraft on a **westerly heading** in the
              **southern hemisphere** **decelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **anti-clockwise**, indicating an apparent turn
              towards the **north**.
            `,
            heading: "westerly" as const,
            hemisphere: "southern" as const,
            speed: "decelerate" as const,
          },
          {
            question: dedent`
              When an aircraft on an **easterly heading** in the
              **northern hemisphere** **accelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **clockwise**, indicating an apparent turn towards the
              **north**.
            `,
            heading: "easterly" as const,
            hemisphere: "northern" as const,
            speed: "accelerate" as const,
          },
          {
            question: dedent`
              When an aircraft on an **easterly heading** in the
              **northern hemisphere** **decelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **anti-clockwise**, indicating an apparent turn
              towards the **south**.
            `,
            heading: "easterly" as const,
            hemisphere: "northern" as const,
            speed: "decelerate" as const,
          },
          {
            question: dedent`
              When an aircraft on an **easterly heading** in the
              **southern hemisphere** **accelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **anti-clockwise**, indicating an apparent turn
              towards the **south**.
            `,
            heading: "easterly" as const,
            hemisphere: "southern" as const,
            speed: "accelerate" as const,
          },
          {
            question: dedent`
              When an aircraft on an **easterly heading** in the
              **southern hemisphere** **decelerates**, the effect of the
              acceleration error causes the magnetic compass to:
            `,
            answer: dedent`
              turn its card **clockwise**, indicating an apparent turn towards the
              **north**.
            `,
            heading: "easterly" as const,
            hemisphere: "southern" as const,
            speed: "decelerate" as const,
          },
        ],
      },
    };
  });

const HomePage: FC = () => {
  const data = Route.useLoaderData();
  const [activeCard, setActiveCard] = useState(0);

  const showCase = useCallback(
    (
      hemisphere: "northern" | "southern",
      speed: "accelerate" | "decelerate",
    ) => {
      setActiveCard((card) =>
        data.demoQuestions.variants.findIndex(
          (variant) =>
            variant.heading === data.demoQuestions.variants[card].heading &&
            variant.hemisphere === hemisphere &&
            variant.speed === speed,
        ),
      );
    },
    [data.demoQuestions],
  );

  return (
    <>
      <div className="relative">
        <PageBackground1
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 -z-1 h-dvh w-full",
            "-scale-y-100 text-accent opacity-[0.48] max-sm:opacity-[0.38]",
          )}
        />
      </div>
      <section
        className={cn(
          "relative isolate flex min-h-dvh top-1/10 shrink-0 flex-col",
          "overflow-hidden",
        )}
      >
        <PageBackground1
          className={cn(
            "pointer-events-none absolute inset-0 -z-1 size-full",
            "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
            "mask-[radial-gradient(ellipse_at_50%_48%,rgb(0_0_0/0.5)_13%,rgb(0_0_0/0.59)_30%,#000_58%)]",
          )}
        />
        <div className="relative flex flex-1 flex-col overflow-hidden">
          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 top-12 bottom-0 -z-1",
              "mx-auto max-w-6xl",
              "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
            )}
          >
            <GraphicTurbofan
              className={cn(
                "absolute top-1/20 left-1/20 w-[48vmin] -translate-1/2",
                "max-sm:top-[10%] max-sm:left-[18%] max-sm:w-48",
              )}
            />
            <GraphicPropeller
              className={cn(
                "absolute top-1/20 right-1/20 w-[43vmin] translate-x-1/2",
                "-translate-y-1/2 rotate-28 max-sm:top-[10%]",
                "max-sm:right-[18%] max-sm:w-44",
              )}
            />
            <GraphicWing
              className={cn(
                "absolute bottom-1/20 left-1/20 w-[64vmin] -translate-x-1/2",
                "translate-y-1/2 -rotate-18 max-sm:bottom-[10%]",
                "max-sm:left-[22%] max-sm:w-64",
              )}
            />
            <GraphicYoke
              className={cn(
                "absolute right-1/20 bottom-1/20 w-[48vmin] translate-1/2",
                "-rotate-12 max-sm:right-[18%] max-sm:bottom-[10%] max-sm:w-44",
              )}
            />
          </div>
          <div
            className={cn(
              "mx-auto flex w-full max-w-296 flex-1 flex-col items-center",
              "justify-center gap-6 px-4 py-12 text-center",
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
            <ButtonLink to="/question-banks" variant="primary" size="large">
              Start studying
              <ChevronRightIcon />
            </ButtonLink>
          </div>
        </div>
        <div className="border-y border-rule bg-paper">
          <ul
            className={cn(
              "mx-auto my-0 grid w-full max-w-292 list-none grid-cols-3",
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
                {Object.keys(data.questionBanks).length.toLocaleString("en-US")}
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
      </section>
      <div className="relative isolate flex flex-col gap-6">
        <section className="relative flex min-h-dvh flex-col">
          <AnimatedBackground
            scene="streamlines"
            className={cn(
              "pointer-events-none absolute inset-x-0 -z-1 w-full text-muted",
              "top-0 h-[calc(100%+12dvh)]",
              "mask-[linear-gradient(transparent,#000_8dvh,#000_calc(100%-24dvh),transparent)]",
              "opacity-45 max-sm:opacity-30",
            )}
          />
          <div className="h-[34dvh] shrink-0" />
          <div
            className={cn(
              "mx-auto flex w-full max-w-296 flex-col gap-3 px-4 py-14",
              "text-center md:gap-6 md:py-24",
            )}
          >
            <h2
              className={cn(
                "m-0 text-3xl font-bold tracking-tighter md:text-5xl",
              )}
            >
              Why <span className="text-brand">Chair Flight?</span>
            </h2>
            <p className="m-0 text-base font-semibold text-balance md:text-3xl">
              We built Chair Flight to be different.
            </p>
            <ul
              className={cn(
                "m-0 grid list-none grid-cols-1 gap-2 p-0",
                "md:mt-4 md:grid-cols-2 md:gap-4 lg:grid-cols-4",
              )}
            >
              <li className="flex">
                <a
                  href="#open-source"
                  className={cn(
                    "grid flex-1 grid-cols-[auto_1fr] items-center gap-x-3",
                    "rounded-2xl border border-rule bg-paper p-3 text-left",
                    "text-ink no-underline transition-colors",
                    "hover:border-accent md:flex md:flex-col md:gap-3",
                    "md:p-6 md:text-center",
                  )}
                >
                  <GithubIcon size={32} className="row-span-2 text-brand" />
                  <h3
                    className={cn(
                      "m-0 text-base font-bold tracking-tight md:text-xl",
                    )}
                  >
                    Open source
                  </h3>
                  <span
                    className={cn(
                      "text-sm text-balance text-muted md:text-base",
                    )}
                  >
                    Free and on GitHub, so you can help make it better.
                  </span>
                </a>
              </li>
              <li className="flex">
                <a
                  href="#question-variants"
                  className={cn(
                    "grid flex-1 grid-cols-[auto_1fr] items-center gap-x-3",
                    "rounded-2xl border border-rule bg-paper p-3 text-left",
                    "text-ink no-underline transition-colors",
                    "hover:border-accent md:flex md:flex-col md:gap-3",
                    "md:p-6 md:text-center",
                  )}
                >
                  <QuestionIcon size={32} className="row-span-2 text-brand" />
                  <h3
                    className={cn(
                      "m-0 text-base font-bold tracking-tight md:text-xl",
                    )}
                  >
                    Question variants
                  </h3>
                  <span
                    className={cn(
                      "text-sm text-balance text-muted md:text-base",
                    )}
                  >
                    Similar questions are grouped, so you learn each thing once.
                  </span>
                </a>
              </li>
              <li className="flex">
                <a
                  href="#fastest"
                  className={cn(
                    "grid flex-1 grid-cols-[auto_1fr] items-center gap-x-3",
                    "rounded-2xl border border-rule bg-paper p-3 text-left",
                    "text-ink no-underline transition-colors",
                    "hover:border-accent md:flex md:flex-col md:gap-3",
                    "md:p-6 md:text-center",
                  )}
                >
                  <ClockIcon size={32} className="row-span-2 text-brand" />
                  <h3
                    className={cn(
                      "m-0 text-base font-bold tracking-tight md:text-xl",
                    )}
                  >
                    The fastest around
                  </h3>
                  <span
                    className={cn(
                      "text-sm text-balance text-muted md:text-base",
                    )}
                  >
                    Others protect "their" IP. We put your experience first.
                  </span>
                </a>
              </li>
              <li className="flex">
                <a
                  href="#zero-to-hero"
                  className={cn(
                    "grid flex-1 grid-cols-[auto_1fr] items-center gap-x-3",
                    "rounded-2xl border border-rule bg-paper p-3 text-left",
                    "text-ink no-underline transition-colors",
                    "hover:border-accent md:flex md:flex-col md:gap-3",
                    "md:p-6 md:text-center",
                  )}
                >
                  <BookIcon size={32} className="row-span-2 text-brand" />
                  <h3
                    className={cn(
                      "m-0 text-base font-bold tracking-tight md:text-xl",
                    )}
                  >
                    From zero to hero
                  </h3>
                  <span
                    className={cn(
                      "text-sm text-balance text-muted md:text-base",
                    )}
                  >
                    From your PPL all the way to your type rating course.
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </section>
        <section
          id="open-source"
          className={cn(
            "relative flex min-h-dvh flex-col items-center",
            "justify-center gap-4 px-4 py-14 text-center md:gap-8 md:py-24",
          )}
        >
          <AnimatedBackground
            scene="git"
            className={cn(
              "pointer-events-none absolute inset-x-0 -z-1 w-full text-muted",
              "-top-[12dvh] h-[calc(100%+24dvh)]",
              "mask-[linear-gradient(transparent,#000_24dvh,#000_calc(100%-24dvh),transparent)]",
              "opacity-40 max-sm:opacity-20",
            )}
          />
          <h2 className="m-0 text-3xl font-bold tracking-tighter md:text-5xl">
            Free and <span className="text-brand">open source.</span>
          </h2>
          <p className="m-0 max-w-2xl text-base text-balance md:text-xl">
            Chair Flight lives on GitHub, a website where people work on
            projects together. Anyone can read it all, and anyone can contribute
            to both the code and the content.
          </p>
          <ul
            className={cn(
              "m-0 grid w-full max-w-3xl list-none grid-cols-1 gap-2 p-0",
              "md:grid-cols-2 md:gap-4",
            )}
          >
            <li
              className={cn(
                "flex flex-col gap-1 rounded-2xl border border-rule",
                "bg-paper p-4 text-left md:gap-3 md:p-6",
              )}
            >
              <h3 className="m-0 text-base font-bold tracking-tight md:text-xl">
                The content
              </h3>
              <p className="m-0 flex-1 text-sm text-muted md:text-base">
                Questions and explanations. Found a mistake, or know a clearer
                way to put something? Change it.
              </p>
              <span className="font-mono text-xs text-muted">CC BY-SA 4.0</span>
            </li>
            <li
              className={cn(
                "flex flex-col gap-1 rounded-2xl border border-rule",
                "bg-paper p-4 text-left md:gap-3 md:p-6",
              )}
            >
              <h3 className="m-0 text-base font-bold tracking-tight md:text-xl">
                The code
              </h3>
              <p className="m-0 flex-1 text-sm text-muted md:text-base">
                The app you are using. Fix a bug, polish a page or build
                something new.
              </p>
              <span className="font-mono text-xs text-muted">
                PolyForm Noncommercial 1.0.0
              </span>
            </li>
          </ul>
          <Button
            href={"https://github.com/chair-flight/chair-flight"}
            variant="primary"
            size="large"
          >
            <GithubIcon />
            Contribute on GitHub
          </Button>
        </section>
        <section
          id="question-variants"
          className={cn(
            "relative flex min-h-dvh flex-col items-center",
            "justify-center gap-6 overflow-x-clip px-4 py-14 text-center",
            "md:gap-8 md:py-24",
          )}
        >
          <AnimatedBackground
            scene="variants"
            className={cn(
              "pointer-events-none absolute inset-x-0 -z-1 w-full text-muted",
              "-top-[12dvh] h-[calc(100%+24dvh)]",
              "mask-[linear-gradient(transparent,#000_24dvh,#000_calc(100%-24dvh),transparent)]",
              "opacity-40 max-sm:opacity-20",
            )}
          />
          <h2 className="m-0 text-3xl font-bold tracking-tighter md:text-5xl">
            Question <span className="text-brand">variants.</span>
          </h2>
          <p className="m-0 max-w-2xl text-base text-balance md:text-xl">
            Learn once, practise as many times as you need.
          </p>
          <div
            className={cn(
              "grid w-full max-w-5xl grid-cols-1 items-center gap-10",
              "md:grid-cols-2 md:gap-16",
            )}
          >
            <VariantsDemoStack
              title={data.demoQuestions.id}
              variants={data.demoQuestions.variants}
              activeIndex={activeCard}
              onSelect={setActiveCard}
            />
            <div
              className={cn(
                "flex flex-col gap-6 max-md:gap-3 max-md:rounded-2xl",
                "max-md:border max-md:border-rule max-md:bg-paper max-md:p-4",
              )}
            >
              <VariantsDemoAndsButtons
                hemisphere={data.demoQuestions.variants[activeCard].hemisphere}
                speed={data.demoQuestions.variants[activeCard].speed}
                onSelect={showCase}
                className="max-md:hidden"
              />
              <p className="m-0 text-sm text-balance md:text-lg">
                In other banks, 8 questions exist to test this exact same
                knowledge. Chair Flight groups them as variants of a single
                question, so you can avoid seeing the same question over and
                over again, or practise the ones you find most challenging as
                many times as you need.
              </p>
              <Link
                to="/question-banks/$questionBank/questions/$question"
                params={{
                  questionBank: "atpl_a",
                  question: data.demoQuestions.id,
                }}
                className="font-bold text-accent no-underline hover:underline"
              >
                Try it
              </Link>
            </div>
          </div>
        </section>
        <section
          id="fastest"
          className={cn(
            "relative flex min-h-dvh flex-col items-center gap-4",
            "px-4 pb-4 text-center md:gap-8 md:pb-8",
          )}
        >
          <AnimatedBackground
            scene="runway"
            className={cn(
              "pointer-events-none absolute inset-x-0 -z-1 w-full text-muted",
              "-top-[12dvh] h-[calc(100%+24dvh)]",
              "mask-[linear-gradient(transparent,#000_24dvh,#000_calc(100%-24dvh),transparent)]",
              "opacity-45 max-sm:opacity-25",
            )}
          />
          <div className="flex h-[40dvh] shrink-0 items-end">
            <h2
              className={cn(
                "m-0 text-3xl font-bold tracking-tighter md:text-5xl",
              )}
            >
              Small means <span className="text-brand">fast.</span>
            </h2>
          </div>
          <p className="m-0 max-w-2xl text-base text-balance md:text-xl">
            Some boring details we are oddly proud of.
          </p>
          <ul
            className={cn(
              "m-0 grid w-full max-w-296 list-none grid-cols-1 gap-2 p-0",
              "md:grid-cols-3 md:gap-4",
            )}
          >
            <li
              className={cn(
                "grid grid-cols-[5.5rem_1fr] items-center gap-x-3",
                "rounded-2xl border border-rule bg-paper p-3 text-left",
                "md:flex md:flex-col md:gap-2 md:p-6 md:text-center",
              )}
            >
              <span
                className={cn(
                  "row-span-2 font-mono text-2xl font-bold text-brand",
                  "md:text-4xl",
                )}
              >
                40 MB
              </span>
              <h3 className="m-0 text-base font-bold tracking-tight md:text-xl">
                Total size
              </h3>
              <p className="m-0 text-sm text-balance text-muted md:text-base">
                All questions, explanations and annexes.
              </p>
            </li>
            <li
              className={cn(
                "grid grid-cols-[5.5rem_1fr] items-center gap-x-3",
                "rounded-2xl border border-rule bg-paper p-3 text-left",
                "md:flex md:flex-col md:gap-2 md:p-6 md:text-center",
              )}
            >
              <span
                className={cn(
                  "row-span-2 font-mono text-2xl font-bold text-brand",
                  "md:text-4xl",
                )}
              >
                {"< 1 s"}
              </span>
              <h3 className="m-0 text-base font-bold tracking-tight md:text-xl">
                Tests and results
              </h3>
              <p className="m-0 text-sm text-balance text-muted md:text-base">
                Ready and marked before you can reach for your coffee.
              </p>
            </li>
            <li
              className={cn(
                "grid grid-cols-[5.5rem_1fr] items-center gap-x-3",
                "rounded-2xl border border-rule bg-paper p-3 text-left",
                "md:flex md:flex-col md:gap-2 md:p-6 md:text-center",
              )}
            >
              <span
                className={cn(
                  "row-span-2 font-mono text-2xl font-bold text-brand",
                  "md:text-4xl",
                )}
              >
                0
              </span>
              <h3 className="m-0 text-base font-bold tracking-tight md:text-xl">
                Ads
              </h3>
              <p className="m-0 text-sm text-balance text-muted md:text-base">
                No banners, no pop-ups, nothing between you and the question.
              </p>
            </li>
          </ul>
        </section>
        <section
          id="zero-to-hero"
          className={cn(
            "relative flex min-h-dvh flex-col items-center justify-center",
            "gap-4 px-4 py-14 text-center md:gap-8 md:py-24",
          )}
        >
          <AnimatedBackground
            scene="traffic"
            className={cn(
              "pointer-events-none absolute inset-x-0 -z-1 w-full text-muted",
              "-top-[12dvh] h-[calc(100%+12dvh)]",
              "mask-[linear-gradient(transparent,#000_24dvh,#000_calc(100%-8dvh),transparent)]",
              "opacity-40 max-sm:opacity-20",
            )}
          />
          <h2 className="m-0 text-3xl font-bold tracking-tighter md:text-5xl">
            From zero <span className="text-brand">to hero.</span>
          </h2>
          <p className="m-0 max-w-2xl text-base text-balance md:text-xl">
            Question banks for your EASA exams, and for the aircraft you fly
            after them.
          </p>
          <ol
            className={cn(
              "m-0 grid w-full max-w-md list-none grid-cols-1 gap-4 p-0",
              "text-left lg:max-w-296 lg:grid-cols-2",
            )}
          >
            <li className="flex flex-col gap-2 md:gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-8 flex-none items-center justify-center",
                    "rounded-full bg-brand font-mono text-sm font-bold",
                    "text-white",
                  )}
                >
                  1
                </span>
                <h3 className="m-0 text-lg font-bold tracking-tight">
                  EASA theory
                </h3>
                <span className="h-0.5 flex-1 bg-accent opacity-40" />
              </div>
              <div className="grid grid-cols-1 gap-2 md:gap-4 lg:grid-cols-2">
                <CardWithOutline
                  kind={data.questionBanks.ppl.subtitle}
                  title={data.questionBanks.ppl.shortTitle}
                  detail={`${data.questionBanks.ppl.numberOfQuestions} questions`}
                  outline={GraphicAirplaneCessna172Side}
                  link={{ to: "/question-banks/ppl_a", preload: "intent" }}
                />
                <CardWithOutline
                  kind={data.questionBanks.atpl.subtitle}
                  title={data.questionBanks.atpl.shortTitle}
                  detail={`${data.questionBanks.atpl.numberOfQuestions} questions`}
                  outline={GraphicAirplaneTecnamP2006tSide}
                  link={{ to: "/question-banks/atpl_a", preload: "intent" }}
                />
              </div>
            </li>
            <li className="flex flex-col gap-2 md:gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-8 flex-none items-center justify-center",
                    "rounded-full bg-brand font-mono text-sm font-bold",
                    "text-white",
                  )}
                >
                  2
                </span>
                <h3 className="m-0 text-lg font-bold tracking-tight">
                  Type rating
                </h3>
                <span className="h-0.5 flex-1 bg-accent opacity-40" />
              </div>
              <div className="grid grid-cols-1 gap-2 md:gap-4 lg:grid-cols-2">
                <CardWithOutline
                  kind={data.questionBanks.a320.subtitle}
                  title={data.questionBanks.a320.shortTitle}
                  detail={`${data.questionBanks.a320.numberOfQuestions} questions`}
                  outline={GraphicAirplaneAirbus320Side}
                  link={{ to: "/question-banks/a320", preload: "intent" }}
                />
                <CardWithOutline
                  kind={data.questionBanks.b737.subtitle}
                  title={data.questionBanks.b737.shortTitle}
                  detail={`${data.questionBanks.b737.numberOfQuestions} questions`}
                  outline={GraphicAirplaneBoeing737Side}
                  link={{ to: "/question-banks/b737", preload: "intent" }}
                />
              </div>
            </li>
          </ol>
        </section>
      </div>
    </>
  );
};

export const Route = createFileRoute("/(public)/_public/")({
  component: HomePage,
  loader: async () => ({
    ...(await getHomePageData()),
    publicHeader: {
      maxSize: "6xl",
      showQuickLinks: true,
      quickLinks: [{ label: "Blog", to: "/blog" }],
    } satisfies PublicHeaderOptions,
    publicLayout: { showBackground: false, smoothScroll: true },
  }),
  head: () => buildPageHead({ title: "Chair Flight", path: "/" }),
});
