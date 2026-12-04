import { useState } from "react";
import { QuestionVariantCards } from "../../../libs/ui/components/base/question-variant-cards";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const VARIANTS = [
  {
    variant: 1,
    question: "What is the maximum operating altitude of the aeroplane?",
    answer: "41 000 ft",
  },
  {
    variant: 2,
    question: "What is the maximum landing weight of the aeroplane?",
    answer: "66 360 kg",
  },
  {
    variant: 3,
    question: "What is the maximum takeoff weight of the aeroplane?",
    answer: "79 016 kg",
  },
];

export const BaseQuestionVariantCardsStory: Story = () => {
  const [selected, setSelected] = useState(1);

  return (
    <StoryBlock title="Example">
      <div className="w-96">
        <QuestionVariantCards
          variants={VARIANTS}
          selectedVariant={selected}
          onVariantChange={setSelected}
        />
      </div>
    </StoryBlock>
  );
};

BaseQuestionVariantCardsStory.title = "Question variant cards";
BaseQuestionVariantCardsStory.about =
  "Selectable cards previewing each variant of a question.";
BaseQuestionVariantCardsStory.group = "Base";
BaseQuestionVariantCardsStory.snippet = `<QuestionVariantCards
  variants={[{ variant: 1, question: "What is lift?", answer: "A force" }]}
  selectedVariant={1}
  onVariantChange={(variant) => {}}
/>`;
