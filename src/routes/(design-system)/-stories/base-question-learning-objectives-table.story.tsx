import { QuestionLearningObjectivesTable } from "../../../libs/ui/components/base/question-learning-objectives-table";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const LEARNING_OBJECTIVES = [
  {
    id: "032.02",
  },
  {
    id: "032.02.01.01",
    text: "Explain the effect of **wind** on the take-off distance.",
  },
  {
    id: "021.01.01.01.01",
    text: "Describe the following structural design philosophy:",
    items: ["safe life", "fail-safe (multiple load paths)", "damage-tolerant"],
    source: "CS 25.571",
  },
];

export const BaseQuestionLearningObjectivesTableStory: Story = () => (
  <>
    <StoryBlock title="Example">
      <div className="w-96">
        <QuestionLearningObjectivesTable
          learningObjectives={LEARNING_OBJECTIVES}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Empty (renders nothing)">
      <QuestionLearningObjectivesTable learningObjectives={[]} />
    </StoryBlock>
  </>
);

BaseQuestionLearningObjectivesTableStory.title =
  "Question learning objectives table";
BaseQuestionLearningObjectivesTableStory.about =
  "Chapter and learning objectives. Empty renders nothing.";
BaseQuestionLearningObjectivesTableStory.group = "Base";
BaseQuestionLearningObjectivesTableStory.snippet = `<QuestionLearningObjectivesTable
  learningObjectives={[
    { id: "010.01.01", text: "The Chicago Convention" },
  ]}
/>`;
