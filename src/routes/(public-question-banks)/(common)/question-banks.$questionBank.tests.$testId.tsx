import {
  createFileRoute,
  notFound,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { z } from "zod/mini";
import { questionBankNameSchema } from "../../../libs/schemas/question-bank-raw/question-bank-name";
import { IS_RUNNING_ON_SERVER } from "../../../libs/ui/utils/where-are-we";
import { getPublicUserLocalData } from "../../-hooks/use-public-user-local-data";
import { buildPageHead } from "../../-utils/build-page-head";

const paramsSchema = z.object({
  questionBank: questionBankNameSchema,
  testId: z.string().check(z.minLength(1)),
});

export const Route = createFileRoute(
  "/(public-question-banks)/(common)/question-banks/$questionBank/tests/$testId",
)({
  component: () => <Outlet />,
  ssr: false,
  preload: false,
  beforeLoad: ({ params, matches }) => {
    if (paramsSchema.safeParse(params).error) throw notFound();
    if (IS_RUNNING_ON_SERVER) return;

    const { tests } = getPublicUserLocalData();
    const test = tests.find((t) => t.id === params.testId);
    const matchedPath = matches.at(-1)?.fullPath;

    if (!test) {
      throw notFound();
    }
    if (test.questionBank !== params.questionBank) {
      throw redirect({
        to: "/question-banks/$questionBank/tests/$testId",
        params: { questionBank: test.questionBank, testId: test.id },
      });
    }
    if (test.status === "finished" && !matchedPath?.endsWith("/review")) {
      throw redirect({
        to: "/question-banks/$questionBank/tests/$testId/review",
        params,
      });
    }
    if (test.status === "finished") return;
    if (test.mode === "study" && !matchedPath?.endsWith("/study")) {
      throw redirect({
        to: "/question-banks/$questionBank/tests/$testId/study",
        params,
      });
    }
    if (test.mode === "exam" && !matchedPath?.endsWith("/exam")) {
      throw redirect({
        to: "/question-banks/$questionBank/tests/$testId/exam",
        params,
      });
    }
  },
  head: () => buildPageHead({ title: "Test · Chair Flight" }),
});
