import { cn } from "../../utils/cn";
import { Markdown } from "./markdown";
import type { FC } from "react";

export const QuestionLearningObjectivesTable: FC<{
  learningObjectives: {
    id: string;
    text?: string;
    items?: string[];
    source?: string;
  }[];
}> = ({ learningObjectives }) => {
  if (learningObjectives.length === 0) return null;

  return (
    <>
      <hr className="m-0 w-full border-0 border-t border-ink/10" />
      <ul className={cn("m-0 flex list-none flex-col gap-4 p-0")}>
        {learningObjectives.map((learningObjective) => (
          <li key={learningObjective.id} className="flex flex-col gap-1">
            <span className="font-mono text-xs font-semibold">
              {learningObjective.id}
            </span>
            {learningObjective.text && (
              <Markdown>{learningObjective.text}</Markdown>
            )}
            {learningObjective.items && learningObjective.items.length > 0 && (
              <ul className="m-0 list-disc pl-6 text-ink/80">
                {learningObjective.items.map((item) => (
                  <li key={item}>
                    <Markdown>{item}</Markdown>
                  </li>
                ))}
              </ul>
            )}
            {learningObjective.source && (
              <span className="text-[11px] whitespace-pre-line text-muted">
                ({learningObjective.source})
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
};
