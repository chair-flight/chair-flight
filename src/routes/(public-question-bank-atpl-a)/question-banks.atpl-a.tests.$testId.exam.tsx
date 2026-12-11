import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useSyncExternalStore } from "react";
import { Button } from "../../libs/ui/components/base/button";
import { Dialog } from "../../libs/ui/components/base/dialog";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { StudySessionHeader } from "../../libs/ui/components/base/study-session-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { useUserState } from "../../libs/ui/hooks/use-user-state";
import { selectTestExam } from "../../libs/ui/user-state/select-test-exam";
import { recordAnalyticsEvent } from "../-server/server-functions/record-analytics-event";
import type { FC } from "react";
import type { Annex } from "../../libs/ui/types/annex";

const LOW_TIME_SECONDS = 5 * 60;

const TestExamPage: FC = () => {
  const params = Route.useParams();
  const context = Route.useRouteContext();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const test = useUserState((state) => selectTestExam(state, params.testId));
  const annexDisclose = useDisclose();
  const exitDisclose = useDisclose();
  const [selectedAnnex, setSelectedAnnex] = useState<Annex>();
  const [annexEditable, setAnnexEditable] = useState(false);

  const subscribeToCountdown = (notify: () => void): (() => void) => {
    const interval = window.setInterval(notify, 1000);
    document.addEventListener("visibilitychange", notify);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", notify);
    };
  };

  const secondsRemaining = useSyncExternalStore(
    subscribeToCountdown,
    () => Math.max(0, Math.ceil((test.deadlineEpochMs - Date.now()) / 1000)),
    () => 0,
  );
  const isExpired = secondsRemaining === 0;

  const onAnnexClick = (annex: Annex, editable: boolean): void => {
    setSelectedAnnex(annex);
    setAnnexEditable(editable);
    annexDisclose.open();
  };

  const exit = (): void => {
    if (!isDesktop && test.currentTab) {
      test.closeTab();
      return;
    }
    exitDisclose.open();
  };

  const selectQuestion = (index: number): void => {
    test.goToQuestion(index);
    if (!isDesktop) test.closeTab();
  };

  const selectQuestionFromDialog = (index: number): void => {
    test.goToQuestion(index);
    test.closeTab();
    exitDisclose.close();
  };

  const finishTest = (): void => {
    test.finish();
    recordAnalyticsEvent({
      name: "finished-test",
      payload: { testId: test.id, score: test.score },
    });
    navigate({
      to: "/question-banks/atpl-a/tests/$testId/review",
      params,
      replace: true,
    });
  };

  useKeyboardShortcuts({
    n: () => test.toggleNavigation(),
    f: () => test.toggleFlag(),
    a: () => test.selectOption(0),
    b: () => test.selectOption(1),
    c: () => test.selectOption(2),
    d: () => test.selectOption(3),
    "1": () => test.selectOption(0),
    "2": () => test.selectOption(1),
    "3": () => test.selectOption(2),
    "4": () => test.selectOption(3),
    tab: () => test.cycleOptionFocus("next"),
    "shift+tab": () => test.cycleOptionFocus("previous"),
    arrowup: () => test.cycleOptionFocus("previous"),
    arrowdown: () => test.cycleOptionFocus("next"),
    arrowleft: () => test.goToQuestion("previous"),
    arrowright: () => test.goToQuestion("next"),
    enter: () => test.selectFocusedOption(),
    " ": () => test.selectFocusedOption(),
    ...(test.currentTab === "navigation"
      ? {
          arrowup: () => test.goToQuestion("previous-line"),
          arrowdown: () => test.goToQuestion("next-line"),
        }
      : undefined),
  });

  return (
    <PageContainer type="fixed-height">
      <PageBackground />
      <StudySessionHeader
        breadcrumbs={context.breadcrumbs}
        timer={{
          hours: Math.floor(secondsRemaining / 3600),
          minutes: Math.floor((secondsRemaining % 3600) / 60),
          seconds: secondsRemaining % 60,
          warning: secondsRemaining <= LOW_TIME_SECONDS,
        }}
        questionNavigation={{
          currentIndex: test.currentQuestionIndex,
          total: test.questionCount,
          open: test.currentTab === "navigation",
          onToggle: () => test.toggleNavigation(),
          onPrevious: () => test.goToQuestion("previous"),
          onNext: () => test.goToQuestion("next"),
        }}
        exitButton={{ emphasize: test.isComplete, onClick: exit }}
      />
      <div className="min-h-0 flex-1">
        <QuestionViewerBody
          currentTab={test.currentTab}
          onTabChange={() => test.closeTab()}
        >
          <QuestionViewerBody.Main>
            <QuestionMultipleChoice
              flagButton={{
                active: test.isFlagged,
                onClick: () => test.toggleFlag(),
              }}
              question={test.currentQuestion.question}
              options={test.currentQuestion.options}
              annexes={test.currentQuestion.annexes}
              selectedOptionId={test.currentQuestion.selectedOptionId}
              focusedOptionIndex={test.focusedOptionIndex}
              disabled={isExpired}
              flagged={test.isFlagged}
              onOptionClick={(optionId) => test.selectOptionById(optionId)}
              onAnnexClick={onAnnexClick}
            />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation
              items={test.navigationItems}
              currentIndex={test.currentQuestionIndex}
              onSelect={selectQuestion}
            />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal
        open={annexDisclose.isOpen && !isExpired}
        onClose={annexDisclose.close}
      >
        <QuestionAnnexViewer
          href={selectedAnnex?.href ?? ""}
          width={selectedAnnex?.width}
          height={selectedAnnex?.height}
          editable={annexEditable}
          onClose={annexDisclose.close}
        />
      </Modal>
      <Modal
        open={exitDisclose.isOpen && !isExpired}
        onClose={exitDisclose.close}
      >
        <Dialog
          title="Leave exam"
          onClose={exitDisclose.close}
          footer={
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="medium"
                variant={test.isComplete ? "default" : "primary"}
                onClick={exitDisclose.close}
              >
                Keep going
              </Button>
              <Button
                size="medium"
                variant={test.isComplete ? "success" : "danger"}
                onClick={finishTest}
              >
                Finish exam
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 p-2 text-sm sm:p-4">
            <p className="m-0">
              {test.isComplete
                ? "You have answered all questions."
                : `Finishing this exam early will mark ${test.unansweredCount} unanswered ${test.unansweredCount === 1 ? "question" : "questions"} as wrong.`}
            </p>
            <QuestionNavigation
              items={test.navigationItems}
              currentIndex={test.currentQuestionIndex}
              onSelect={selectQuestionFromDialog}
            />
            <p className="m-0">Are you sure you want to finish?</p>
          </div>
        </Dialog>
      </Modal>
      <Modal open={isExpired} onClose={finishTest}>
        <Dialog
          title="Time is up"
          onClose={finishTest}
          footer={
            <div className="flex justify-end">
              <Button size="medium" variant="primary" onClick={finishTest}>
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
