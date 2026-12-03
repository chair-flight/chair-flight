import { isAnnexReferenced } from "../../../core/question-bank/is-annex-referenced";
import { cn } from "../../utils/cn";
import { CheckIcon } from "../icons/check-icon";
import { CloseIcon } from "../icons/close-icon";
import { Markdown } from "./markdown";
import { MarkdownImage } from "./markdown-image";
import type { FC } from "react";
import type { QuestionAnnex } from "../../../schemas/app/question-annex";

export const QuestionMultipleChoice: FC<{
  title?: string;
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  explanation?: string;
  annexes?: QuestionAnnex[];
  selectedOptionId?: string;
  focusedOptionIndex?: number | null;
  correctOptionId?: string;
  showResult?: boolean;
  disabled?: boolean;
  flagged?: boolean;
  onOptionClick: (optionId: string) => void;
  onAnnexClick?: (annex: QuestionAnnex, editable: boolean) => void;
}> = ({
  title,
  question,
  options,
  explanation = "",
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
  const shownText = `${question}\n${explanation}`;
  const attachedAnnexes = annexes.filter(
    (annex) => !isAnnexReferenced(annex.id, shownText),
  );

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
        {title && (
          <div className="mb-1 font-mono text-[10px] leading-none text-ink">
            {title}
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
        {attachedAnnexes.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {attachedAnnexes.map((annex) => (
              <MarkdownImage
                key={annex.id}
                annex={annex}
                onClick={onAnnexClick}
              />
            ))}
          </div>
        )}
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
              <span className="flex-none text-xs text-muted/70">
                {index + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
