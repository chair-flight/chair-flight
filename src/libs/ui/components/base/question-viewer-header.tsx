import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { ChevronLeftIcon } from "../icons/chevron-left-icon";
import { ChevronRightIcon } from "../icons/chevron-right-icon";
import { CloseIcon } from "../icons/close-icon";
import { ExternalLinkIcon } from "../icons/external-link-icon";
import { FlagIcon } from "../icons/flag-icon";
import { InfoModeIcon } from "../icons/info-mode-icon";
import { LinkIcon } from "../icons/link-icon";
import { RefreshIcon } from "../icons/refresh-icon";
import { ButtonIcon } from "./button-icon";
import type { LinkProps } from "@tanstack/react-router";
import type { CSSProperties, FC } from "react";

const pad = (value: number) => String(value).padStart(2, "0");

const Divider: FC = () => (
  <span aria-hidden="true" className="h-5 w-px flex-none bg-rule" />
);

export const QuestionViewerHeader: FC<{
  fullWidth?: boolean;
  backButton?: LinkProps;
  title?: string;
  time?: {
    hours: number;
    minutes: number;
    seconds: number;
    warning?: boolean;
  };
  openQuestion?: LinkProps;
  link?: {
    copied: boolean;
    onCopy: () => void;
  };
  shuffle?: {
    count: number;
    onShuffle: () => void;
  };
  flag?: {
    flagged: boolean;
    onToggle: () => void;
  };
  infoPanel?: {
    open: boolean;
    onToggle: () => void;
  };
  questionNavigation?: {
    currentIndex: number;
    total: number;
    open: boolean;
    onToggle: () => void;
    onPrevious: () => void;
    onNext: () => void;
  };
  exitReady?: boolean;
  onExit?: () => void;
}> = ({
  fullWidth,
  backButton,
  title,
  time,
  openQuestion,
  link,
  shuffle,
  flag,
  infoPanel,
  questionNavigation,
  exitReady,
  onExit,
}) => {
  return (
    <div
      className={cn(
        "@container w-full",
        !fullWidth &&
          cn(
            "mx-auto max-w-3xl min-[512px]:px-2 min-[512px]:pt-2",
            "min-[1280px]:px-4 min-[1280px]:pt-4",
          ),
      )}
    >
      <header
        className={cn(
          "relative z-10 w-full bg-paper text-ink",
          "@max-lg:border-b @max-lg:border-rule",
          fullWidth
            ? "border-b border-rule"
            : "@lg:rounded-lg @lg:border @lg:border-rule @lg:shadow-sm",
        )}
      >
        <div
          className={cn(
            "@max-sm:[&_button]:size-7 relative flex min-h-10 items-center gap-1 px-2",
            "min-[1280px]:px-4",
            "@sm:gap-2",
            fullWidth && "mx-auto max-w-7xl",
          )}
        >
          {backButton && (
            <>
              <Link
                {...backButton}
                aria-label="Back"
                className={cn(
                  "inline-flex flex-none items-center gap-1 text-sm font-semibold",
                  "text-ink no-underline hover:text-accent",
                )}
              >
                <ChevronLeftIcon className="size-4" />
              </Link>
              <Divider />
            </>
          )}
          {title && (
            <span
              className={cn(
                "@max-md:hidden min-w-0 flex-1 truncate text-sm font-semibold",
                time && "@md:max-w-[calc(50%-4.5rem)]",
              )}
            >
              {title}
            </span>
          )}
          <span className={cn("flex-1", title && !time && "@md:hidden")} />
          {time && (
            <span
              role="timer"
              aria-label="Time"
              className={cn(
                "flex-none font-mono text-xs font-semibold tabular-nums",
                "@max-md:-order-1 @md:absolute @md:left-1/2 @md:-translate-x-1/2",
                time.warning && "text-danger",
              )}
            >
              {pad(time.hours)}:{pad(time.minutes)}:{pad(time.seconds)}
            </span>
          )}
          {(openQuestion || link || shuffle || flag || infoPanel) && (
            <div className="flex flex-none items-center">
              {openQuestion && (
                <Link
                  {...openQuestion}
                  target="_blank"
                  aria-label="Open question"
                  className={cn(
                    "inline-flex size-8 flex-none items-center justify-center",
                    "rounded-md text-ink hover:text-accent @max-sm:size-7",
                    "[&_svg]:size-4",
                  )}
                >
                  <ExternalLinkIcon />
                </Link>
              )}
              {link && (
                <ButtonIcon
                  label="Copy link"
                  className={cn(
                    "[&_svg]:transition-transform [&_svg]:duration-300",
                    link.copied && "text-accent [&_svg]:scale-125",
                  )}
                  onClick={link.onCopy}
                >
                  <LinkIcon />
                </ButtonIcon>
              )}
              {shuffle && (
                <ButtonIcon
                  label="Shuffle question"
                  style={
                    { "--turn": `${shuffle.count * 180}deg` } as CSSProperties
                  }
                  className={cn(
                    "[&_svg]:rotate-(--turn) [&_svg]:transition-transform",
                    "[&_svg]:duration-500",
                  )}
                  onClick={shuffle.onShuffle}
                >
                  <RefreshIcon />
                </ButtonIcon>
              )}
              {flag && (
                <ButtonIcon
                  label="Flag question"
                  aria-pressed={flag.flagged}
                  className={cn(
                    flag.flagged &&
                      "text-amber-500! [&_svg]:fill-current enabled:hover:text-amber-500",
                  )}
                  onClick={flag.onToggle}
                >
                  <FlagIcon />
                </ButtonIcon>
              )}
              {infoPanel && (
                <ButtonIcon
                  label="Info Panel"
                  aria-pressed={infoPanel.open}
                  className={cn(
                    infoPanel.open &&
                      "[&_rect]:fill-accent [&_rect]:stroke-accent [&_path]:stroke-white",
                  )}
                  onClick={infoPanel.onToggle}
                >
                  <InfoModeIcon />
                </ButtonIcon>
              )}
            </div>
          )}
          {questionNavigation && (
            <>
              <Divider />
              <div className="flex flex-none items-center">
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
                    "@max-sm:w-auto!",
                    questionNavigation.open &&
                      "bg-accent-soft! text-accent! enabled:hover:text-accent",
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
              </div>
            </>
          )}
          {onExit && (
            <>
              <Divider />
              <ButtonIcon
                label="Exit"
                className={cn(
                  exitReady &&
                    "text-success! motion-safe:[&_svg]:animate-test-exit-pulse",
                )}
                onClick={onExit}
              >
                <CloseIcon />
              </ButtonIcon>
            </>
          )}
        </div>
      </header>
    </div>
  );
};
