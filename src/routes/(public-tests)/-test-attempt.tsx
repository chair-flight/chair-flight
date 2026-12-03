import { Button } from "../../libs/ui/components/base/button";
import { Dialog } from "../../libs/ui/components/base/dialog";
import { Modal } from "../../libs/ui/components/base/modal";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { QuestionViewerHeader } from "../../libs/ui/components/base/question-viewer-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { QUESTION_BANK_BACKGROUNDS } from "../../libs/ui/components/outlines/question-bank-backgrounds";
import { TestNotFound } from "../../libs/ui/components/tests/test-not-found";
import { cn } from "../../libs/ui/utils/cn";
import { useTestViewer } from "../-hooks/use-test-viewer";
import type { FC } from "react";
import type { Test } from "../../libs/schemas/app/test";

export const TestAttempt: FC<{
  test: Test;
  updateTest: (test: Test) => void;
}> = ({ test, updateTest }) => {
  const viewer = useTestViewer(
    { test, updateTest },
    {
      showInformationTab: test.mode === "study",
      obscureExplanationUntilAnsweredOnMobile: false,
      obscureExplanationUntilAnsweredOnDesktop: true,
      showOpenQuestion: test.mode === "study",
      showAnswerResult: test.mode === "study",
      showQuestionTitle: test.mode === "study",
      showTimer: test.mode === "exam",
    },
  );
  const { exitDialog, timeUpDialog } = viewer;
  const exam = test.mode === "exam";

  const Background = QUESTION_BANK_BACKGROUNDS[test.questionBank];

  if (!viewer.isReady) return <TestNotFound />;

  return (
    <div className="fixed inset-0 flex flex-col bg-canvas text-ink">
      <Background
        className={cn(
          "pointer-events-none fixed inset-0 -z-10 size-full",
          "text-accent opacity-[0.24]",
        )}
      />
      <QuestionViewerHeader fullWidth {...viewer.viewerHeader} />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody {...viewer.viewerBody}>
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice {...viewer.questionMultipleChoice} />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation {...viewer.questionExplanation} />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation {...viewer.navigation} />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal {...viewer.annexModal}>
        <QuestionAnnexViewer {...viewer.annexViewer} />
      </Modal>
      <Modal open={exitDialog.open} onClose={exitDialog.onClose}>
        <Dialog
          title={exam ? "Leave exam" : "Leave study session"}
          onClose={exitDialog.onClose}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="medium"
                variant={exitDialog.complete ? "default" : "primary"}
                onClick={exitDialog.onClose}
              >
                Keep going
              </Button>
              <Button
                size="medium"
                variant={exitDialog.complete ? "success" : "danger"}
                onClick={exitDialog.onFinish}
              >
                Finish test
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 p-2 text-sm sm:p-4">
            <p className="m-0">
              {exitDialog.complete
                ? "You have answered all questions."
                : `Finishing this ${exam ? "exam" : "test"} early will mark ${exitDialog.unanswered} unanswered ${exitDialog.unanswered === 1 ? "question" : "questions"} as wrong.`}
            </p>
            <QuestionNavigation {...exitDialog.navigation} />
            <p className="m-0">Are you sure you want to finish?</p>
          </div>
        </Dialog>
      </Modal>
      <Modal open={timeUpDialog.open} onClose={timeUpDialog.onFinish}>
        <Dialog
          title="Time is up"
          onClose={timeUpDialog.onFinish}
          footer={
            <div className="flex justify-end">
              <Button
                size="medium"
                variant="primary"
                onClick={timeUpDialog.onFinish}
              >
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
    </div>
  );
};
