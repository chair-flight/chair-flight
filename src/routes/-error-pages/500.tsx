import { PageBackground1 } from "../../libs/ui/components/outlines/page-background-1";
import { cn } from "../../libs/ui/utils/cn";
import type { ErrorComponentProps } from "@tanstack/react-router";
import type { FC } from "react";

export const ErrorPage: FC<ErrorComponentProps> = () => {
  return (
    <div className="mx-auto max-w-md p-10 text-center text-muted">
      <PageBackground1
        className={cn(
          "pointer-events-none fixed inset-0 -z-1 size-full",
          "text-accent opacity-[0.48] max-sm:opacity-[0.38]",
        )}
      />
      Something went wrong.{" "}
      <a className="text-accent underline" href="/">
        Go to the home page
      </a>
    </div>
  );
};
