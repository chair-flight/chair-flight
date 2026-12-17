import { useState } from "react";
import { QuestionNavigation } from "../../../libs/ui/components/base/question-navigation";
import { StoryBlock } from "../-components/story-block";
import type { QuestionNavigationItem } from "../../../libs/ui/components/base/question-navigation";
import type { Story } from "../../../libs/ui/types/story";

const STATUSES: QuestionNavigationItem["status"][] = [
  "unanswered",
  "answered",
  "correct",
  "wrong",
];

export const ITEMS: QuestionNavigationItem[] = [
  ...Array.from({ length: 40 }, (_, index) => index + 1),
  ...Array.from({ length: 41 }, (_, index) => index + 200),
].map((number, index) => ({
  id: `q-${number}`,
  number,
  status: STATUSES[(index * 7) % STATUSES.length],
  flagged: index % 11 === 3,
}));

export const BaseQuestionNavigationStory: Story = () => {
  const [current, setCurrent] = useState(4);

  return (
    <StoryBlock title="Example">
      <div className="w-80">
        <QuestionNavigation
          items={ITEMS}
          currentIndex={current}
          onSelect={setCurrent}
        />
      </div>
    </StoryBlock>
  );
};

BaseQuestionNavigationStory.title = "Question navigation";
BaseQuestionNavigationStory.about =
  "A grid of question numbers coloured by status.";
BaseQuestionNavigationStory.group = "Base";
BaseQuestionNavigationStory.snippet = `<QuestionNavigation
  items={[
    {
      id: "q1",
      number: 1,
      status: "correct",
      flagged: true,
    },
  ]}
  review={false}
  currentIndex={0}
  onSelect={(index) => {}}
/>`;
