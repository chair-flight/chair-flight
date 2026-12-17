import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { getTestScore } from "../../libs/core/tests/get-test-score";
import { Button } from "../../libs/ui/components/base/button";
import { Dialog } from "../../libs/ui/components/base/dialog";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { StudySessionHeader } from "../../libs/ui/components/base/study-session-header";
import { Toaster } from "../../libs/ui/components/base/toaster";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { writeLocalStorageUserData } from "../../libs/ui/utils/local-storage-user-data";
import { recordAnalyticsEvent } from "../-server/server-functions/record-analytics-event";
import { saveUserTest } from "../-server/server-functions/save-user-test";
import { useTestExamSession } from "../-ui/hooks/use-test-exam-session";
import type { FC } from "react";
import type { Test } from "../../libs/schemas/tests/test";

const TestExamPage: FC = () => {
  const params = Route.useParams();
  const context = Route.useRouteContext();
  const navigate = useNavigate();
  const isAccountTest = context.storage === "account";

  const exam = useTestExamSession(context.initialTestState, {
    advanceQuestionOnAnswer: false,
    saveTest: (test: Test): void => {
      if (isAccountTest) {
        saveUserTest(test).catch((error) => {
          console.error("Failed to save test", error);
        });
        return;
      }
      writeLocalStorageUserData((data) => ({
        ...data,
        tests: data.tests.with(
          data.tests.findIndex((t) => t.id === test.id),
          test,
        ),
      }));
    },
    finishTest: async (test: Test) => {
      try {
        if (isAccountTest) await saveUserTest(test);
      } catch {
        Toaster.error("Could not save your test. Please try again.");
        return;
      }
      recordAnalyticsEvent({
        name: "finished-test",
        payload: { testId: test.id, score: getTestScore(test).score },
      });
      navigate({
        to: "/question-banks/atpl-a/tests/$testId/review",
        params,
        replace: true,
      });
    },
  });

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <StudySessionHeader breadcrumbs={context.breadcrumbs} {...exam.header} />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody {...exam.tabs}>
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice {...exam.currentQuestion} />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation {...exam.navigation} />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal open={exam.annexDialog.isOpen} onClose={exam.annexDialog.close}>
        <QuestionAnnexViewer
          {...exam.annexDialog.viewer}
          onClose={exam.annexDialog.close}
        />
      </Modal>
      <Modal
        open={exam.testEarlyFinishModal.isOpen}
        onClose={exam.testEarlyFinishModal.close}
      >
        <Dialog
          title="Leave exam"
          onClose={exam.testEarlyFinishModal.close}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="medium"
                variant={
                  exam.testEarlyFinishModal.isComplete ? "default" : "primary"
                }
                onClick={exam.testEarlyFinishModal.close}
              >
                Keep going
              </Button>
              <Button
                size="medium"
                variant={
                  exam.testEarlyFinishModal.isComplete ? "success" : "danger"
                }
                onClick={exam.finishTest}
              >
                Finish exam
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 p-2 text-sm sm:p-4">
            <p className="m-0">{exam.testEarlyFinishModal.message}</p>
            <QuestionNavigation
              {...exam.navigation}
              onSelect={exam.testEarlyFinishModal.selectQuestion}
            />
            <p className="m-0">Are you sure you want to finish?</p>
          </div>
        </Dialog>
      </Modal>
      <Modal open={exam.testCompletedModal.isOpen} onClose={exam.finishTest}>
        <Dialog
          title="Time is up"
          onClose={exam.finishTest}
          footer={
            <div className="flex justify-end">
              <Button size="medium" variant="primary" onClick={exam.finishTest}>
                See results
              </Button>
            </div>
          }
        >
          <p className="m-0 p-2 text-sm sm:p-4">
            The time for this exam has run out.
          </p>
        </Dialog>
      </Modal>
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/exam",
)({
  component: TestExamPage,
  head: () => ({ meta: [{ title: "Exam · Chair Flight" }] }),
});
