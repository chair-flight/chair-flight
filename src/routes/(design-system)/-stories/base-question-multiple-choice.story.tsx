import { useState } from "react";
import { QuestionMultipleChoice } from "../../../libs/ui/components/base/question-multiple-choice";
import { StoryBlock } from "../-components/story-block";
import type { Annex } from "../../../libs/ui/types/annex";
import type { Story } from "../../../libs/ui/types/story";

const OPTIONS = [
  { id: "a", text: "1100 psi" },
  { id: "b", text: "1850 psi" },
  { id: "c", text: "3000 psi" },
  { id: "d", text: "1000 psi" },
];

const ANNEX: Annex = {
  id: "oxygen",
  href: "/content/annexes/atpl-a/QVAOB-APIJ-1.svg",
  width: 1285,
  height: 1540,
};

export const BaseQuestionMultipleChoiceStory: Story = () => {
  const [selected, setSelected] = useState<string>();
  const [flagged, setFlagged] = useState(false);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shuffles, setShuffles] = useState(0);

  return (
    <StoryBlock title="Question with an annex">
      <div className="max-w-2xl">
        <QuestionMultipleChoice
          question={`What is the flight crew maximum oxygen pressure for the first flight of the day?\n\n![Figure](annex:${ANNEX.id}:md)`}
          title="QCJDM"
          flagButton={{
            active: flagged,
            onClick: () => setFlagged((previous) => !previous),
          }}
          explanationButton={{
            active: explanationOpen,
            onClick: () => setExplanationOpen((previous) => !previous),
          }}
          commentsButton={{
            active: commentsOpen,
            onClick: () => setCommentsOpen((previous) => !previous),
          }}
          shuffleButton={{
            count: shuffles,
            onClick: () => setShuffles((previous) => previous + 1),
          }}
          options={OPTIONS}
          annexes={[ANNEX]}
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

BaseQuestionMultipleChoiceStory.title = "Question multiple choice";
BaseQuestionMultipleChoiceStory.about =
  "A question with options; pick one to see the result.";
BaseQuestionMultipleChoiceStory.group = "Base";
BaseQuestionMultipleChoiceStory.snippet = `<QuestionMultipleChoice
  title="QCJDM"
  flagButton={{ active: false, onClick: () => {} }}
  explanationButton={{ active: false, onClick: () => {} }}
  commentsButton={{ active: false, onClick: () => {} }}
  shuffleButton={{ count: 0, onClick: () => {} }}
  question="What is lift?"
  options={[{ id: "a", text: "A force" }]}
  annexes={[]}
  selectedOptionId="a"
  focusedOptionIndex={0}
  correctOptionId="a"
  showResult={true}
  disabled={false}
  flagged={false}
  onOptionClick={(optionId) => {}}
  onAnnexClick={(annex, editable) => {}}
/>`;
