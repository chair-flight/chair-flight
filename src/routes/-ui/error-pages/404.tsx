import { createLink } from "@tanstack/react-router";
import { Button } from "../../../libs/ui/components/base/button";
import { PageBackground } from "../../../libs/ui/components/base/page-background";
import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageHeader } from "../../../libs/ui/components/base/page-header";
import { PageMain } from "../../../libs/ui/components/base/page-main";
import { ChevronRightIcon } from "../../../libs/ui/components/icons/chevron-right-icon";
import { GraphicLostFlightChart } from "../../../libs/ui/components/outlines/graphic-lost-flight-chart";
import { cn } from "../../../libs/ui/utils/cn";
import type { FC } from "react";

const ButtonLink = createLink(Button);

export const NotFoundPage: FC = () => {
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
            Error 404
          </p>
          <h1
            className={cn(
              "m-0 text-4xl leading-none font-bold tracking-tighter",
              "md:text-6xl",
            )}
          >
            Content not found
          </h1>
          <p className="m-0 max-w-md text-muted">
            The page you are looking for has been moved, or never existed. Check
            the address, or head back to a known waypoint.
          </p>
        </div>
        <div
          className={cn(
            "flex flex-wrap items-center justify-center gap-3",
            "md:mt-7 md:justify-start md:self-start",
          )}
        >
          <ButtonLink to="/" variant="primary" size="large">
            Back to home
          </ButtonLink>
          <ButtonLink to="/question-banks" size="large">
            Start studying
            <ChevronRightIcon />
          </ButtonLink>
        </div>
        <div
          className={cn(
            "w-full max-w-56 self-center",
            "md:col-start-2 md:row-span-2 md:row-start-1 md:max-w-none",
          )}
        >
          <GraphicLostFlightChart className="h-full w-full text-accent" />
        </div>
      </PageMain>
    </PageContainer>
  );
};
