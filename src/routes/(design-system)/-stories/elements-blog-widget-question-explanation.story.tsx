import { BlogWidgetQuestionExplanation } from "../../../libs/ui/components/elements/blog-widget-question-explanation";
import { StoryBlock } from "../-components/story-block";
import { STORY_TEST_FINISHED } from "../-mock-data/design-system-mock-data";
import type { Story } from "../../../libs/ui/types/story";

export const ElementsBlogWidgetQuestionExplanationStory: Story = () => (
  <StoryBlock title="Standalone explanation">
    <BlogWidgetQuestionExplanation
      explanation={STORY_TEST_FINISHED.questions[0].explanation}
    />
  </StoryBlock>
);

ElementsBlogWidgetQuestionExplanationStory.title =
  "Blog widget · Question explanation";
ElementsBlogWidgetQuestionExplanationStory.about =
  "An explanation that can appear anywhere in a post, separately from its question.";
ElementsBlogWidgetQuestionExplanationStory.group = "Elements";
ElementsBlogWidgetQuestionExplanationStory.snippet = `<BlogWidgetQuestionExplanation
  explanation="Standard sea level pressure is **1013.25 hPa**."
  annexes={[]}
  onAnnexClick={(annex, editable) => {}}
  learningObjectives={[]}
/>`;
