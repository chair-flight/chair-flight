import { cn } from "../../utils/cn";
import { GLOBAL_EVENTS } from "../../utils/global-events";
import { ChevronLeftIcon } from "../icons/chevron-left-icon";
import { ChevronRightIcon } from "../icons/chevron-right-icon";
import { CloseIcon } from "../icons/close-icon";
import { GridIcon } from "../icons/grid-icon";
import { MoonIcon } from "../icons/moon-icon";
import { SunIcon } from "../icons/sun-icon";
import { Breadcrumbs } from "./breadcrumbs";
import { ButtonIcon } from "./button-icon";
import type { FC } from "react";

const pad = (value: number): string => String(value).padStart(2, "0");

export const StudySessionHeader: FC<{
  breadcrumbs?: string[];
  timer?: {
    hours: number;
    minutes: number;
    seconds: number;
    warning?: boolean;
  };
  questionNavigation?: {
    currentIndex: number;
    total: number;
    open: boolean;
    onToggle: () => void;
    onPrevious: () => void;
    onNext: () => void;
  };
  exitButton?: {
    emphasize?: boolean;
    onClick: () => void;
  };
}> = ({ breadcrumbs = [], timer, questionNavigation, exitButton }) => {
  const items = breadcrumbs.map((label) => ({
    label,
    onClick: exitButton?.onClick,
  }));

  return (
    <div className="sticky top-0 z-40 h-10 flex-none md:static max-md:h-12">
      <header
        className={cn(
          "h-full w-full border-b border-rule bg-paper px-2 text-ink lg:px-4",
          "md:fixed md:inset-x-0 md:h-10 md:top-0 md:z-40 md:will-change-transform",
        )}
      >
        <div
          className={cn(
            "mx-auto grid h-10 w-full max-w-6xl items-center gap-2 max-md:h-12",
            "grid-cols-[1fr_auto_1fr]",
            "max-md:[&_button]:size-10 max-md:[&_button_svg]:size-5",
          )}
        >
          <div className="flex min-w-0 max-md:hidden">
            <Breadcrumbs items={items} />
          </div>
          <div className="col-start-2 row-start-1 flex min-w-0 items-center">
            {questionNavigation && (
              <>
                <ButtonIcon
                  label="Previous question"
                  disabled={questionNavigation.currentIndex <= 0}
                  onClick={questionNavigation.onPrevious}
                >
                  <ChevronLeftIcon />
                </ButtonIcon>
                <ButtonIcon
                  label="Question navigation"
                  aria-pressed={questionNavigation.open}
                  className={cn(
                    "w-auto gap-1.5 px-2 font-mono text-xs tabular-nums",
                    "max-md:w-auto!",
                  )}
                  onClick={questionNavigation.onToggle}
                >
                  {questionNavigation.currentIndex + 1}/
                  {questionNavigation.total}
                </ButtonIcon>
                <ButtonIcon
                  label="Next question"
                  disabled={
                    questionNavigation.currentIndex >=
                    questionNavigation.total - 1
                  }
                  onClick={questionNavigation.onNext}
                >
                  <ChevronRightIcon />
                </ButtonIcon>
              </>
            )}
          </div>
          <div className="col-start-3 row-start-1 flex items-center justify-end">
            {timer && (
              <span
                role="timer"
                aria-label="Time remaining"
                className={cn(
                  "mr-1 font-mono text-xs font-semibold tabular-nums",
                  timer.warning && "text-danger",
                )}
              >
                {pad(timer.hours)}:{pad(timer.minutes)}:{pad(timer.seconds)}
              </span>
            )}
            {questionNavigation && (
              <ButtonIcon
                label="Question grid"
                aria-pressed={questionNavigation.open}
                className={cn(
                  "max-lg:hidden",
                  questionNavigation.open &&
                    "[&_rect]:fill-accent [&_rect]:stroke-accent",
                )}
                onClick={questionNavigation.onToggle}
              >
                <GridIcon />
              </ButtonIcon>
            )}
            <ButtonIcon
              label="Switch Light / Dark mode"
              onClick={() => {
                window.dispatchEvent(new Event(GLOBAL_EVENTS.themeToggle));
              }}
            >
              <SunIcon className="in-data-[theme=dark]:hidden" />
              <MoonIcon className="hidden in-data-[theme=dark]:block" />
            </ButtonIcon>
            {exitButton && (
              <ButtonIcon
                label="Exit"
                className={cn(
                  exitButton.emphasize &&
                    "text-success! motion-safe:[&_svg]:animate-test-exit-pulse",
                )}
                onClick={exitButton.onClick}
              >
                <CloseIcon />
              </ButtonIcon>
            )}
          </div>
        </div>
      </header>
    </div>
  );
};
