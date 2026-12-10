import { cn } from "../../utils/cn";
import { CheckIcon } from "../icons/check-icon";
import { CloseIcon } from "../icons/close-icon";
import { CommentIcon } from "../icons/comment-icon";
import { FlagIcon } from "../icons/flag-icon";
import { InfoModeIcon } from "../icons/info-mode-icon";
import { RefreshIcon } from "../icons/refresh-icon";
import { ButtonIcon } from "./button-icon";
import { Markdown } from "./markdown";
import type { CSSProperties, FC } from "react";
import type { Annex } from "../../types/annex";

export const QuestionMultipleChoice: FC<{
  title?: string;
  explanationButton?: { onClick: () => void; active?: boolean };
  commentsButton?: { onClick: () => void; active?: boolean };
  flagButton?: { onClick: () => void; active?: boolean };
  shuffleButton?: { onClick: () => void; count: number };
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  annexes?: Annex[];
  selectedOptionId?: string;
  focusedOptionIndex?: number | null;
  correctOptionId?: string;
  showResult?: boolean;
  disabled?: boolean;
  flagged?: boolean;
  onOptionClick: (optionId: string) => void;
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
}> = ({
  title,
  explanationButton,
  commentsButton,
  flagButton,
  shuffleButton,
  question,
  options,
  annexes = [],
  selectedOptionId,
  focusedOptionIndex,
  correctOptionId,
  showResult,
  disabled,
  flagged,
  onOptionClick,
  onAnnexClick,
}) => {
  return (
    <div className="flex flex-col gap-2 lg:gap-4">
      <div
        className={cn(
          "relative min-h-28 overflow-hidden rounded-md border border-rule",
          "bg-paper p-2 lg:px-4 lg:py-3",
        )}
      >
        {flagged && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-0 right-0 size-0 border-t-[28px] border-l-[28px]",
              "border-l-transparent border-t-amber-400",
            )}
          />
        )}
        {(title ||
          explanationButton ||
          commentsButton ||
          flagButton ||
          shuffleButton) && (
          <div className="mb-1 flex min-h-6 items-center justify-between gap-2">
            <div className="font-mono text-[10px] leading-none text-ink">
              {title}
            </div>
            <div className="relative z-10 -my-1 flex items-center">
              {explanationButton && (
                <ButtonIcon
                  label="Explanation"
                  aria-pressed={explanationButton.active}
                  className={cn(
                    explanationButton.active &&
                      "[&_rect]:fill-accent [&_rect]:stroke-accent [&_path]:stroke-white",
                  )}
                  onClick={explanationButton.onClick}
                >
                  <InfoModeIcon />
                </ButtonIcon>
              )}
              {commentsButton && (
                <ButtonIcon
                  label="Comments"
                  aria-pressed={commentsButton.active}
                  className={cn(
                    commentsButton.active &&
                      "[&_path]:fill-accent [&_path]:stroke-accent",
                  )}
                  onClick={commentsButton.onClick}
                >
                  <CommentIcon />
                </ButtonIcon>
              )}
              {shuffleButton && (
                <ButtonIcon
                  label="Shuffle question"
                  style={
                    {
                      "--turn": `${shuffleButton.count * 180}deg`,
                    } as CSSProperties
                  }
                  className={cn(
                    "[&_svg]:rotate-(--turn) [&_svg]:transition-transform",
                    "[&_svg]:duration-500",
                  )}
                  onClick={shuffleButton.onClick}
                >
                  <RefreshIcon />
                </ButtonIcon>
              )}
              {flagButton && (
                <ButtonIcon
                  label="Flag question"
                  aria-pressed={flagButton.active}
                  className={cn(
                    flagButton.active &&
                      "text-amber-500! [&_svg]:fill-current enabled:hover:text-amber-500",
                  )}
                  onClick={flagButton.onClick}
                >
                  <FlagIcon />
                </ButtonIcon>
              )}
            </div>
          </div>
        )}
        <Markdown
          question
          large
          renderAnnexes
          annexes={annexes}
          className="text-ink!"
          onAnnexClick={onAnnexClick}
        >
          {question}
        </Markdown>
      </div>
      <div className="flex flex-col gap-2">
        {options.map((option, index) => {
          const selected = option.id === selectedOptionId;
          const correct = option.id === correctOptionId;
          const state = !showResult
            ? selected
              ? "selected"
              : "idle"
            : correct
              ? "correct"
              : selected
                ? "wrong"
                : "idle";
          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              className={cn(
                "flex min-h-19.5 cursor-pointer items-center gap-2.5",
                "rounded-md border border-rule-strong bg-paper px-3 py-2 text-left text-sm",
                "text-ink disabled:cursor-default",
                state === "idle" &&
                  !showResult &&
                  "border-ink/80 hover:border-accent",
                state === "idle" && showResult && "border-ink/20 opacity-50",
                state === "selected" && "border-brand",
                state === "correct" && "border-success",
                state === "correct" && !selected && "border-2",
                state === "wrong" && "border-danger",
                index === focusedOptionIndex &&
                  "outline-2 outline-offset-2 outline-accent",
              )}
              onClick={() => onOptionClick(option.id)}
            >
              <span
                className={cn(
                  "grid size-4 flex-none place-items-center rounded-full border-2",
                  "text-white",
                  state === "idle" && "border-ink/40",
                  state === "selected" && "border-brand bg-brand",
                  state === "correct" && "border-success bg-success",
                  state === "wrong" && "border-danger bg-danger",
                )}
              >
                {state === "correct" && (
                  <CheckIcon size={10} strokeWidth={3.5} />
                )}
                {state === "wrong" && <CloseIcon size={10} strokeWidth={3.5} />}
              </span>
              <span className="flex-1">{option.text}</span>
              <span className="flex-none text-xs text-muted/70 max-lg:hidden">
                {index + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
