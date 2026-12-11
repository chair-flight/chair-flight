import { PageBackground } from "../../../libs/ui/components/base/page-background";
import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageMain } from "../../../libs/ui/components/base/page-main";
import type { ErrorComponentProps } from "@tanstack/react-router";
import type { FC } from "react";

export const ErrorPage: FC<ErrorComponentProps> = () => {
  return (
    <PageContainer type="scroll">
      <PageBackground />
      <PageMain className="text-center text-muted max-w-md">
        <p className="m-0">
          Something went wrong.{" "}
          <a className="text-accent underline" href="/">
            Go to the home page
          </a>
        </p>
      </PageMain>
    </PageContainer>
  );
};
