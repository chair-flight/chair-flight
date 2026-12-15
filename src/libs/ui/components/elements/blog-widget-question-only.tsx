import { useState } from "react";
import { cn } from "../../utils/cn";
import { Markdown } from "../base/markdown";
import { CheckIcon } from "../icons/check-icon";
import { CloseIcon } from "../icons/close-icon";
import type { FC } from "react";
import type { Annex } from "../../types/annex";

export const BlogWidgetQuestionOnly: FC<{
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  correctOptionId: string;
  annexes?: Annex[];
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
  selectedOptionId?: string | null;
  onOptionClick?: (optionId: string) => void;
  disabled?: boolean;
}> = ({
  question,
  options,
  correctOptionId,
  annexes,
  onAnnexClick,
  selectedOptionId,
  onOptionClick,
  disabled,
}) => {
  const [answer, setAnswer] = useState<string>();
  const isControlled = selectedOptionId !== undefined;
  const selected = isControlled ? selectedOptionId : answer;
  const correctOption = options.find((option) => option.id === correctOptionId);
  const selectOption = (id: string) => {
    if (!isControlled) setAnswer(id);
    onOptionClick?.(id);
  };

  return (
    <div className="flex flex-col gap-3">
      <Markdown
        large
        question
        renderAnnexes
        annexes={annexes}
        onAnnexClick={onAnnexClick}
        className="font-semibold text-ink!"
      >
        {question}
      </Markdown>
      <div className="flex flex-col gap-2">
        {options.map((option, index) => {
          const isSelected = option.id === selected;
          const isCorrect = option.id === correctOptionId;
          const isRight = Boolean(selected) && isCorrect;
          const isWrong = isSelected && !isCorrect;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => selectOption(option.id)}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2",
                "text-left text-sm enabled:cursor-pointer",
                !isRight &&
                  !isWrong &&
                  "border-rule bg-paper enabled:hover:border-accent",
                isRight && "border-success bg-success-soft/50",
                isWrong && "border-danger bg-danger-soft/50",
              )}
            >
              <span className="font-mono text-xs font-semibold text-muted">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1 wrap-break-word">
                {option.text}
              </span>
              {isRight && (
                <CheckIcon className="text-success" strokeWidth={3} />
              )}
              {isWrong && <CloseIcon className="text-danger" strokeWidth={3} />}
            </button>
          );
        })}
      </div>
      {!isControlled && (
        <span role="status" className="sr-only">
          {answer &&
            (answer === correctOptionId
              ? "Correct"
              : `Incorrect. The correct answer is ${correctOption?.text}.`)}
        </span>
      )}
    </div>
  );
};
