import { Link } from "@tanstack/react-router";
import { cn } from "../../utils/cn";
import { Markdown } from "./markdown";
import type { LinkProps } from "@tanstack/react-router";
import type { FC } from "react";

export const QuestionLearningObjectivesTable: FC<{
  learningObjectives: {
    id: string;
    text?: string;
    link: LinkProps;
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
          <Link
            {...item.link}
            className={cn(
              "col-span-full grid grid-cols-subgrid items-baseline",
              "text-ink no-underline hover:text-accent",
            )}
          >
            <span className="font-mono text-xs font-semibold">{item.id}</span>
            {item.text ? <Markdown>{item.text}</Markdown> : <span />}
          </Link>
        </li>
      ))}
    </ul>
  );
};
