import { cn } from "../../utils/cn";
import { Button } from "./button";
import { Markdown } from "./markdown";
import type { FC } from "react";
import type { Annex } from "../../types/annex";

export const QuestionExplanation: FC<{
  explanation?: string;
  obscured?: boolean;
  onReveal?: () => void;
  annexes?: Annex[];
  onAnnexClick?: (annex: Annex, editable: boolean) => void;
}> = ({ explanation, obscured, onReveal, annexes, onAnnexClick }) => {
  if (!explanation) {
    return <p className="m-0 text-sm text-muted">No explanation yet.</p>;
  }
  const sources = explanation.match(
    /(?:\n\n(?:Sources?(?::| —)|Further reading:) [^\n]+)+$/,
  )?.[0];
  const body = sources ? explanation.slice(0, -sources.length) : explanation;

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
          {body}
        </Markdown>
        {sources && (
          <footer className="mt-3">
            <hr className="mb-2 border-rule" />
            <Markdown className="text-xs leading-4.5 [&_p]:text-muted">
              {sources.trim()}
            </Markdown>
          </footer>
        )}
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
