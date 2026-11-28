import { createFileRoute, Navigate } from "@tanstack/react-router";
import { TestNotFound } from "../../libs/ui/components/tests/test-not-found";
import { buildPageHead } from "../../libs/ui/utils/build-page-head";
import { usePublicUserLocalData } from "../-hooks/use-public-user-local-data";
import { TestAttempt } from "./-test-attempt";
import type { FC } from "react";

const TestStudyPage: FC = () => {
  const params = Route.useParams();
  const [{ tests }, { updateTest }] = usePublicUserLocalData();
  const test = tests.find((item) => item.id === params.testId);

  if (!test) return <TestNotFound />;
  if (test.questionBank !== params.questionBank) {
    return (
      <Navigate
        to="/question-banks/$questionBank/tests/$testId"
        params={{ questionBank: test.questionBank, testId: test.id }}
        replace
      />
    );
  }
  if (test.status === "finished") {
    return (
      <Navigate
        to="/question-banks/$questionBank/tests/$testId/review"
        params={params}
        replace
      />
    );
  }
  if (test.mode === "exam") {
    return (
      <Navigate
        to="/question-banks/$questionBank/tests/$testId/exam"
        params={params}
        replace
      />
    );
  }

  return <TestAttempt key={test.id} test={test} updateTest={updateTest} />;
};

export const Route = createFileRoute(
  "/(public-tests)/question-banks/$questionBank/tests/$testId/study",
)({
  component: TestStudyPage,
  ssr: false,
  head: () => buildPageHead({ title: "Study session · Chair Flight" }),
});
