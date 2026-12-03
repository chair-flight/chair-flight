import { cn } from "../../utils/cn";
import { Markdown } from "./markdown";
import type { FC } from "react";

export const QuestionLearningObjectivesTable: FC<{
  learningObjectives: {
    id: string;
    text?: string;
  }[];
}> = ({ learningObjectives }) => {
  if (learningObjectives.length === 0) return null;

  return (
    <ul
      className={cn(
        "m-0 grid list-none grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-0 text-sm",
      )}
    >
      {learningObjectives.map((item) => (
        <li
          key={item.id}
          className="col-span-full grid grid-cols-subgrid items-baseline"
        >
          <span className="font-mono text-xs font-semibold">{item.id}</span>
          {item.text ? <Markdown>{item.text}</Markdown> : <span />}
        </li>
      ))}
    </ul>
  );
};
