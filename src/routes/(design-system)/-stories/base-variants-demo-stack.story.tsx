import { useState } from "react";
import { VariantsDemoStack } from "../../../libs/ui/components/base/variants-demo-stack";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const VARIANTS = [
  {
    question: "An aircraft **accelerates** on a **westerly heading**.",
    answer: "The compass indicates a turn towards the **north**.",
  },
  {
    question: "An aircraft **decelerates** on a **westerly heading**.",
    answer: "The compass indicates a turn towards the **south**.",
  },
  {
    question: "An aircraft **accelerates** on an **easterly heading**.",
    answer: "The compass indicates a turn towards the **north**.",
  },
];

export const BaseVariantsDemoStackStory: Story = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="max-w-md">
      <StoryBlock title="Stack">
        <VariantsDemoStack
          title="QQGZI"
          variants={VARIANTS}
          activeIndex={activeIndex}
          onSelect={setActiveIndex}
        />
      </StoryBlock>
    </div>
  );
};

BaseVariantsDemoStackStory.title = "Variants demo stack";
BaseVariantsDemoStackStory.about =
  "A controlled deck of question variants. Text wrapped in ** is highlighted.";
BaseVariantsDemoStackStory.group = "Base";
BaseVariantsDemoStackStory.snippet = `<VariantsDemoStack
  title="Compass errors"
  variants={[{ question: "What is lift?", answer: "A force" }]}
  activeIndex={0}
  onSelect={(index) => {}}
  className="max-w-md"
/>`;
