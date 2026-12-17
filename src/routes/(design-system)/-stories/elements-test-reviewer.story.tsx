import { getTestScore } from "../../../libs/core/tests/get-test-score";
import { TestReviewer } from "../../../libs/ui/components/elements/test-reviewer";
import { StoryBlock } from "../-components/story-block";
import { STORY_TEST_FINISHED } from "../-mock-data/design-system-mock-data";
import type { Story } from "../../../libs/ui/types/story";

const CHAPTERS = [
  { id: "050.01", text: "The atmosphere" },
  { id: "050.02", text: "Wind" },
];

const QUESTION_LEARNING_OBJECTIVES = Object.fromEntries(
  STORY_TEST_FINISHED.questions.map((question, index) => [
    question.templateId,
    [index < 4 ? "050.01.01" : "050.02.01"],
  ]),
);

const TEST = {
  ...STORY_TEST_FINISHED,
  questions: STORY_TEST_FINISHED.questions.map((question, index) => ({
    ...question,
    flagged: index === 2 || index === 4,
  })),
};
const RESULT = getTestScore(TEST);

export const ElementsTestReviewerStory: Story = () => (
  <StoryBlock title="Finished test">
    <div className="overflow-hidden rounded-lg border border-rule">
      <TestReviewer
        test={TEST}
        result={RESULT}
        showExplanations
        questionLink={(index) => ({
          to: "/question-banks/atpl-a/questions/$question",
          params: { question: TEST.questions[index]?.templateId ?? "" },
        })}
        chapters={CHAPTERS}
        questionLearningObjectives={QUESTION_LEARNING_OBJECTIVES}
      />
    </div>
  </StoryBlock>
);

ElementsTestReviewerStory.title = "Test reviewer";
ElementsTestReviewerStory.about =
  "The results and question filters of a finished test.";
ElementsTestReviewerStory.group = "Elements";
ElementsTestReviewerStory.snippet = `<TestReviewer
  test={{
    finishedAtEpochMs: 1767225600000,
    timeSpentInMs: 600000,
    questions: [
      {
        questionId: "QCJDM",
        templateId: "v1",
        question: "What is lift?",
        explanation: "Lift is an aerodynamic force.",
        annexes: [],
        selectedOptionId: "a",
        correctOptionId: "a",
        flagged: false,
        options: [{ id: "a", text: "A force" }],
      },
    ],
  }}
  visibleIndexes={undefined}
  showAllOptions={false}
  showExplanations
  result={{ correctAnswers: 1, score: 100, passed: true }}
  chapters={[{ id: "010.01", text: "ICAO" }]}
  questionLearningObjectives={{ QCJDM: ["010.01.01"] }}
  onAnnexClick={(annex, editable) => {}}
  questionLink={(index) => ({
    to: "/question-banks/atpl-a/questions/$question",
    params: { question: "QCJDM" },
  })}
/>`;
