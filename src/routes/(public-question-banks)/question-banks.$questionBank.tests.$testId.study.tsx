import { createFileRoute, Navigate, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import { formatMillisecondsAsClock } from "../../libs/base/format-values";
import { TestViewer } from "../../libs/ui/components/tests/test-viewer";
import { buildPageHead } from "../../libs/ui/utils/build-page-head";
import { usePublicUserLocalData } from "../-hooks/use-public-user-local-data";
import { useTestAnnex } from "../-hooks/use-test-annex";
import { useTestSession } from "../-hooks/use-test-session";
import type { ComponentProps, FC } from "react";

const TestStudyPage: FC = () => {
  const params = Route.useParams();
  const [{ tests }, { updateTest }] = usePublicUserLocalData();
  const test = tests.find((item) => item.id === params.testId);
  if (!test) throw notFound();

  const session = useTestSession(test, updateTest);
  const annex = useTestAnnex();
  const { goToQuestion, selectOption, secondsRemaining } = session;
  const { currentQuestionIndex, durationInMs, mode, questions } = test;
  const current = questions[currentQuestionIndex];

  const question = useMemo(
    () => ({
      ...current,
      title: mode === "study" ? current?.templateId : undefined,
      onOptionClick: selectOption,
      onAnnexClick: annex.onAnnexClick,
    }),
    [annex.onAnnexClick, current, mode, selectOption],
  );

  const navigation = useMemo<ComponentProps<typeof TestViewer>["navigation"]>(
    () => ({
      currentQuestionIndex,
      items: questions.map((item) => ({
        id: item.questionId,
        flagged: item.flagged,
        status: !item.selectedOptionId
          ? "unanswered"
          : mode === "exam"
            ? "answered"
            : item.selectedOptionId === item.correctOptionId
              ? "correct"
              : "wrong",
      })),
      onNavigation: goToQuestion,
    }),
    [currentQuestionIndex, goToQuestion, mode, questions],
  );

  const information = useMemo(
    () => ({ explanation: current?.explanation }),
    [current],
  );

  const timer = useMemo(
    () => ({
      remaining: formatMillisecondsAsClock(
        secondsRemaining * 1000,
        durationInMs >= 60 * 60 * 1000,
      ),
      warning: secondsRemaining <= 5 * 60,
      expired: secondsRemaining === 0,
    }),
    [durationInMs, secondsRemaining],
  );

  if (!current) throw notFound();
  if (test.status === "finished") {
    return (
      <Navigate
        to="/question-banks/$questionBank/tests/$testId/review"
        params={params}
        replace
      />
    );
  }

  return (
    <div className="fixed inset-0">
      <TestViewer
        {...annex}
        mode={mode}
        title={test.title}
        question={question}
        navigation={navigation}
        information={information}
        timer={timer}
        onToggleFlag={session.toggleFlag}
        onFinish={session.finishTest}
      />
    </div>
  );
};

export const Route = createFileRoute(
  "/(public-question-banks)/question-banks/$questionBank/tests/$testId/study",
)({
  component: TestStudyPage,
  ssr: false,
  head: () => buildPageHead({ title: "Study session · Chair Flight" }),
});
