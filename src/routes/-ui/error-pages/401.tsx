import { createLink, useLocation } from "@tanstack/react-router";
import { Button } from "../../../libs/ui/components/base/button";
import { PageBackground } from "../../../libs/ui/components/base/page-background";
import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageHeader } from "../../../libs/ui/components/base/page-header";
import { PageMain } from "../../../libs/ui/components/base/page-main";
import { GraphicPropeller } from "../../../libs/ui/components/outlines/graphic-propeller";
import { cn } from "../../../libs/ui/utils/cn";
import type { FC } from "react";

const ButtonLink = createLink(Button);

export const UnauthorizedPage: FC = () => {
  const href = useLocation({ select: (location) => location.href });

  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageHeader showThemeButton />
      <PageMain
        className={cn(
          "grid max-w-6xl content-center justify-items-center gap-x-10",
          "gap-y-4 text-center sm:py-8 md:grid-cols-2",
          "md:grid-rows-[auto_auto] md:justify-items-start md:gap-y-0",
          "md:text-left",
        )}
      >
        <div className="flex flex-col items-center gap-3 md:items-start md:self-end">
          <p
            className={cn(
              "m-0 text-sm font-semibold tracking-widest text-accent",
              "uppercase",
            )}
          >
            Error 401
          </p>
          <h1
            className={cn(
              "m-0 text-4xl leading-none font-bold tracking-tighter",
              "md:text-6xl",
            )}
          >
            Sign in required
          </h1>
          <p className="m-0 max-w-md text-muted">
            This page is only available to signed-in users. Sign in, or head
            back to a known waypoint.
          </p>
        </div>
        <div
          className={cn(
            "flex flex-wrap items-center justify-center gap-3",
            "md:mt-7 md:justify-start md:self-start",
          )}
        >
          <ButtonLink
            to="/sign-in"
            search={{ redirect: href }}
            variant="primary"
            size="large"
          >
            Sign in
          </ButtonLink>
          <ButtonLink to="/" size="large">
            Back to home
          </ButtonLink>
        </div>
        <div
          className={cn(
            "w-full max-w-56 self-center",
            "md:col-start-2 md:row-span-2 md:row-start-1 md:max-w-none",
          )}
        >
          <GraphicPropeller className="h-full w-full text-accent" />
        </div>
      </PageMain>
    </PageContainer>
  );
};
