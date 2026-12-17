import { BlogWidgetQuestionViewer } from "../../../libs/ui/components/elements/blog-widget-question-viewer";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const VARIANTS = [
  {
    variantId: 1,
    question: "At a ground speed of 120 kt, how far do you fly in 30 minutes?",
    options: [
      { id: "a", text: "60 NM" },
      { id: "b", text: "120 NM" },
      { id: "c", text: "240 NM" },
    ],
    correctOptionId: "a",
    explanation: "In half an hour you cover **120 × 0.5 = 60 NM**.",
  },
  {
    variantId: 3,
    question: "At a ground speed of 120 kt, how far do you fly in 45 minutes?",
    options: [
      { id: "a", text: "45 NM" },
      { id: "b", text: "90 NM" },
      { id: "c", text: "120 NM" },
    ],
    correctOptionId: "b",
    explanation:
      "In three quarters of an hour you cover **120 × 0.75 = 90 NM**.",
  },
];

export const ElementsBlogWidgetQuestionViewerStory: Story = () => (
  <>
    <StoryBlock title="Switch variants and review your answers">
      <BlogWidgetQuestionViewer
        id="QDEMO"
        bank="ATPL(A)"
        subject="General Navigation"
        variants={VARIANTS}
        learningObjectives={[
          {
            id: "Demo",
            text: "Calculate distance from ground speed and time.",
          },
        ]}
      />
    </StoryBlock>
    <StoryBlock title="Single variant">
      <BlogWidgetQuestionViewer
        id="QSINGLE"
        bank="ATPL(A)"
        variants={VARIANTS.slice(0, 1)}
      />
    </StoryBlock>
  </>
);

ElementsBlogWidgetQuestionViewerStory.title = "Blog widget · Question viewer";
ElementsBlogWidgetQuestionViewerStory.about =
  "An interactive question with a separate answer for each variant and an expandable explanation.";
ElementsBlogWidgetQuestionViewerStory.group = "Elements";
ElementsBlogWidgetQuestionViewerStory.snippet = `<BlogWidgetQuestionViewer
  id="QDEMO"
  bank="ATPL(A)"
  subject="General Navigation"
  variants={${JSON.stringify(VARIANTS, null, 2).replaceAll("\n", "\n  ")}}
  annexes={[]}
  learningObjectives={[]}
  onAnnexClick={(annex, editable) => {}}
/>`;
