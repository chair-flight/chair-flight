import { cn } from "../../../libs/ui/utils/cn";
import { StoryBlock } from "./story-block";
import type { FC } from "react";

const SNIPPET_TOKEN =
  /("[^"]*"|'[^']*'|`[^`]*`|=>|<\/?[A-Za-z][\w.]*|\/?>|\b\d[\d_.]*\b|\b(?:true|false|null|undefined)\b|\b[\w-]+(?==[{"])|\b\w+(?=:))/;

const SNIPPET_COLOURS: [RegExp, string][] = [
  [/^["'`]/, "text-success"],
  [/^<|^\/?>$/, "text-accent"],
  [/^(\d|(true|false|null|undefined)$)/, "text-warning"],
  [/^\w/, "text-danger"],
];

export const CodeSnippets: FC<{ snippet: string }> = ({ snippet }) => (
  <StoryBlock title="Code snippets">
    <pre
      className={cn(
        "m-0 overflow-x-auto rounded-md border border-rule",
        "bg-paper p-3 font-mono text-xs leading-5",
      )}
    >
      <code>
        {snippet
          .split(SNIPPET_TOKEN)
          .map((token, index, tokens) => ({
            token,
            isToken: index % 2 === 1,
            start: tokens.slice(0, index).join("").length,
          }))
          .map(({ token, isToken, start }) => (
            <span
              key={start}
              className={
                isToken
                  ? SNIPPET_COLOURS.find(([pattern]) =>
                      pattern.test(token),
                    )?.[1]
                  : undefined
              }
            >
              {token}
            </span>
          ))}
      </code>
    </pre>
  </StoryBlock>
);
