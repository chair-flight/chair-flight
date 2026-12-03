import { useState } from "react";
import { buildAnnotatedAnnexHref } from "../../../libs/core/question-generation/build-annotated-annex-href";
import { QuestionMultipleChoice } from "../../../libs/ui/components/base/question-multiple-choice";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const OPTIONS = [
  { id: "a", text: "1100 psi" },
  { id: "b", text: "1850 psi" },
  { id: "c", text: "3000 psi" },
  { id: "d", text: "1000 psi" },
];

const ANNOTATED_HREF = buildAnnotatedAnnexHref({
  href: "/content/annexes/atpl_a/APIJ.svg",
  width: 1285,
  height: 1540,
  annotations: [
    { type: "line", from: [200, 1200], to: [900, 400], dash: "14 9" },
    { type: "circle", x: 900, y: 400, r: 14, fill: "#0d33a6" },
  ],
});

export const ElementsQuestionMultipleChoiceStory: Story = () => {
  const [selected, setSelected] = useState<string>();

  return (
    <StoryBlock title="Question with an annotated annex">
      <div className="max-w-2xl">
        <QuestionMultipleChoice
          question="What is the flight crew maximum oxygen pressure for the first flight of the day?"
          options={OPTIONS}
          annexes={[ANNOTATED_HREF]}
          selectedOptionId={selected}
          correctOptionId="b"
          showResult={Boolean(selected)}
          disabled={Boolean(selected)}
          onOptionClick={setSelected}
        />
      </div>
    </StoryBlock>
  );
};

ElementsQuestionMultipleChoiceStory.title = "Question multiple choice";
ElementsQuestionMultipleChoiceStory.about =
  "A question with options; pick one to see the result.";
ElementsQuestionMultipleChoiceStory.group = "Elements";
