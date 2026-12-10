import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../../libs/ui/components/base/button";
import { Dialog } from "../../libs/ui/components/base/dialog";
import { Modal } from "../../libs/ui/components/base/modal";
import { PageBackground } from "../../libs/ui/components/base/page-background";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { QuestionExplanation } from "../../libs/ui/components/base/question-explanation";
import { QuestionMultipleChoice } from "../../libs/ui/components/base/question-multiple-choice";
import { QuestionNavigation } from "../../libs/ui/components/base/question-navigation";
import { QuestionViewerBody } from "../../libs/ui/components/base/question-viewer-body";
import { StudySessionHeader } from "../../libs/ui/components/base/study-session-header";
import { QuestionAnnexViewer } from "../../libs/ui/components/elements/question-annex-viewer";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { useKeyboardShortcuts } from "../../libs/ui/hooks/use-keyboard-shortcuts";
import { useMediaQuery } from "../../libs/ui/hooks/use-media-query";
import { useUserState } from "../../libs/ui/hooks/use-user-state";
import { selectTestStudy } from "../../libs/ui/user-state/select-test-study";
import { QuestionCommentsPanel } from "../-components/question-comments-panel";
import { recordAnalyticsEvent } from "../-server-functions/record-analytics-event";
import type { FC } from "react";
import type { Annex } from "../../libs/ui/types/annex";

const TestStudyPage: FC = () => {
  const params = Route.useParams();
  const context = Route.useRouteContext();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const test = useUserState((state) => selectTestStudy(state, params.testId));
  const annexDisclose = useDisclose();
  const exitDisclose = useDisclose();
  const [selectedAnnex, setSelectedAnnex] = useState<Annex>();
  const [annexEditable, setAnnexEditable] = useState(false);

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
    i: () => test.toggleTab("info"),
    e: () => test.toggleTab("info"),
    n: () => test.toggleTab("navigation"),
    f: () => test.currentQuestion.toggleFlag(),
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
        questionNavigation={{
          currentIndex: test.currentQuestionIndex,
          total: test.questionCount,
          open: test.currentTab === "navigation",
          onToggle: () => test.toggleTab("navigation"),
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
              title={test.currentQuestion.templateId}
              flagButton={{
                active: test.isFlagged,
                onClick: () => test.currentQuestion.toggleFlag(),
              }}
              explanationButton={{
                active: test.currentTab === "info",
                onClick: () => test.toggleTab("info"),
              }}
              commentsButton={{
                active: test.currentTab === "comments",
                onClick: () => test.toggleTab("comments"),
              }}
              question={test.currentQuestion.question}
              options={test.currentQuestion.options}
              annexes={test.currentQuestion.annexes}
              selectedOptionId={test.currentQuestion.selectedOptionId}
              focusedOptionIndex={test.focusedOptionIndex}
              correctOptionId={test.currentQuestion.correctOptionId}
              showResult={test.isAnswerRevealed}
              disabled={test.isAnswerRevealed}
              flagged={test.isFlagged}
              onOptionClick={(optionId) => test.selectOptionById(optionId)}
              onAnnexClick={onAnnexClick}
            />
          </QuestionViewerBody.Main>
          <QuestionViewerBody.Aside tab="info" title="Explanation">
            <QuestionExplanation
              explanation={test.currentQuestion.explanation}
              obscured={isDesktop && test.isExplanationObscured}
              annexes={test.currentQuestion.annexes}
              onReveal={() => test.currentQuestion.revealExplanation()}
              onAnnexClick={onAnnexClick}
            />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="comments" title="Comments">
            <QuestionCommentsPanel
              key={test.currentQuestion.templateId}
              questionBank="atpl-a"
              questionId={test.currentQuestion.templateId}
              obscured={isDesktop && test.isExplanationObscured}
              onReveal={() => test.currentQuestion.revealExplanation()}
            />
          </QuestionViewerBody.Aside>
          <QuestionViewerBody.Aside tab="navigation" title="Questions" compact>
            <QuestionNavigation
              items={test.navigationItems}
              currentIndex={test.currentQuestionIndex}
              onSelect={selectQuestion}
            />
          </QuestionViewerBody.Aside>
        </QuestionViewerBody>
      </div>
      <Modal open={annexDisclose.isOpen} onClose={annexDisclose.close}>
        <QuestionAnnexViewer
          href={selectedAnnex?.href ?? ""}
          width={selectedAnnex?.width}
          height={selectedAnnex?.height}
          editable={annexEditable}
          onClose={annexDisclose.close}
        />
      </Modal>
      <Modal open={exitDisclose.isOpen} onClose={exitDisclose.close}>
        <Dialog
          title="Leave study session"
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
                Finish test
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 p-2 text-sm sm:p-4">
            <p className="m-0">
              {test.isComplete
                ? "You have answered all questions."
                : `Finishing this test early will mark ${test.unansweredCount} unanswered ${test.unansweredCount === 1 ? "question" : "questions"} as wrong.`}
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
    </PageContainer>
  );
};

export const Route = createFileRoute(
  "/(public-question-bank-atpl-a)/question-banks/atpl-a/tests/$testId/study",
)({
  component: TestStudyPage,
  head: () => ({ meta: [{ title: "Study session · Chair Flight" }] }),
});
