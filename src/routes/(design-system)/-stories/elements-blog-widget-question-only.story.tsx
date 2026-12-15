import { BlogWidgetQuestionOnly } from "../../../libs/ui/components/elements/blog-widget-question-only";
import { StoryBlock } from "../-components/story-block";
import { STORY_TEST_FINISHED } from "../-mock-data/design-system-mock-data";
import type { Story } from "../../../libs/ui/types/story";

export const ElementsBlogWidgetQuestionOnlyStory: Story = () => {
  const { question, options, correctOptionId } =
    STORY_TEST_FINISHED.questions[0];

  return (
    <StoryBlock title="Try an answer, then change it">
      <BlogWidgetQuestionOnly
        question={question}
        options={options}
        correctOptionId={correctOptionId}
      />
    </StoryBlock>
  );
};

ElementsBlogWidgetQuestionOnlyStory.title = "Blog widget · Question only";
ElementsBlogWidgetQuestionOnlyStory.about =
  "A single question with immediate feedback and no explanation or variant controls.";
ElementsBlogWidgetQuestionOnlyStory.group = "Elements";
ElementsBlogWidgetQuestionOnlyStory.snippet = `<BlogWidgetQuestionOnly
  question="What is the standard sea level pressure in the ISA?"
  options={[
    { id: "a", text: "1013.25 hPa" },
    { id: "b", text: "1000 hPa" },
  ]}
  correctOptionId="a"
  annexes={[]}
  onAnnexClick={(annex, editable) => {}}
  selectedOptionId={selectedOptionId ?? null}
  onOptionClick={setSelectedOptionId}
  disabled={false}
/>`;
