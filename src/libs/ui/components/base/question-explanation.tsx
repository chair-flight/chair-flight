import { cn } from "../../utils/cn";
import { Button } from "./button";
import { Markdown } from "./markdown";
import type { FC } from "react";
import type { QuestionAnnex } from "../../../schemas/app/question-annex";

export const QuestionExplanation: FC<{
  explanation?: string;
  obscured?: boolean;
  onReveal?: () => void;
  annexes?: QuestionAnnex[];
  onAnnexClick?: (annex: QuestionAnnex, editable: boolean) => void;
}> = ({ explanation, obscured, onReveal, annexes, onAnnexClick }) => {
  if (!explanation) {
    return <p className="m-0 text-sm text-muted">No explanation yet.</p>;
  }
  return (
    <div className="relative">
      <div
        inert={obscured}
        aria-hidden={obscured}
        className={cn(
          "transition-[filter] duration-200",
          obscured && "pointer-events-none blur-sm select-none",
        )}
      >
        <Markdown renderAnnexes annexes={annexes} onAnnexClick={onAnnexClick}>
          {explanation}
        </Markdown>
      </div>
      {obscured && (
        <div className="absolute inset-0 grid place-items-center">
          <Button size="small" onClick={onReveal}>
            Reveal explanation
          </Button>
        </div>
      )}
    </div>
  );
};
