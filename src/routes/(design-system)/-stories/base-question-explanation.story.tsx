import { QuestionExplanation } from "../../../libs/ui/components/base/question-explanation";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseQuestionExplanationStory: Story = () => (
  <>
    <StoryBlock title="With explanation">
      <div className="w-96">
        <QuestionExplanation explanation="Headwind **reduces** the ground speed, so the take-off run is shorter." />
      </div>
    </StoryBlock>
    <StoryBlock title="With source">
      <div className="w-96">
        <QuestionExplanation
          explanation={
            "### Basic Regulation, Article 76(1) — Agency measures\n\n" +
            "EASA assists the Commission in preparing proposals.\n\n" +
            "Source: Regulation (EU) 2018/1139 of the European Parliament and of the Council"
          }
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Obscured until answered">
      <div className="w-96">
        <QuestionExplanation
          obscured
          explanation="Headwind **reduces** the ground speed, so the take-off run is shorter."
          onReveal={() => undefined}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Without explanation">
      <QuestionExplanation />
    </StoryBlock>
  </>
);

BaseQuestionExplanationStory.title = "Question explanation";
BaseQuestionExplanationStory.about =
  "The explanation markdown, or a placeholder when empty.";
BaseQuestionExplanationStory.group = "Base";
BaseQuestionExplanationStory.snippet = `<QuestionExplanation
  explanation={"EASA assists the Commission in preparing proposals.\\n\\nSource: Regulation (EU) 2018/1139"}
  obscured={true}
  onReveal={() => {}}
  annexes={[]}
  onAnnexClick={(annex, editable) => {}}
/>`;
