import { MarkdownImage } from "../../../libs/ui/components/base/markdown-image";
import { StoryBlock } from "../-components/story-block";
import type { QuestionAnnex } from "../../../libs/schemas/app/question-annex";
import type { Story } from "../../../libs/ui/types/story";

const PLAIN_ANNEX: QuestionAnnex = {
  id: "plain",
  href: "/content/annexes/atpl-a/APIJ.svg",
  width: 1285,
  height: 1540,
  annotations: [],
};

const ANNOTATED_ANNEX: QuestionAnnex = {
  ...PLAIN_ANNEX,
  id: "annotated",
  annotations: [
    {
      type: "line",
      from: [200, 1200],
      to: [900, 400],
      dash: "14 9",
      arrow: true,
    },
    { type: "circle", x: 900, y: 400, r: 14, fill: "#0d33a6" },
    { type: "text", x: 300, y: 300, text: "FL 380", size: 48 },
    {
      type: "rect",
      x: 150,
      y: 150,
      width: 400,
      height: 200,
      stroke: "#d11a1a",
      strokeWidth: 4,
    },
  ],
};

export const BaseMarkdownImageStory: Story = () => (
  <>
    <StoryBlock title="Small">
      <MarkdownImage annex={PLAIN_ANNEX} size="sm" />
    </StoryBlock>
    <StoryBlock title="Medium">
      <MarkdownImage annex={PLAIN_ANNEX} size="md" />
    </StoryBlock>
    <StoryBlock title="Large">
      <MarkdownImage annex={PLAIN_ANNEX} size="lg" />
    </StoryBlock>
    <StoryBlock title="Annotated">
      <div className="flex flex-wrap items-start gap-4">
        <MarkdownImage annex={ANNOTATED_ANNEX} size="sm" />
        <MarkdownImage annex={ANNOTATED_ANNEX} size="md" />
      </div>
    </StoryBlock>
    <StoryBlock title="Clickable">
      <MarkdownImage annex={PLAIN_ANNEX} size="sm" onClick={() => {}} />
    </StoryBlock>
    <StoryBlock title="Missing">
      <div className="flex flex-wrap items-start gap-4">
        <MarkdownImage size="sm" />
        <MarkdownImage size="md" />
      </div>
    </StoryBlock>
  </>
);

BaseMarkdownImageStory.title = "Markdown image";
BaseMarkdownImageStory.about =
  "An annex image as shown in markdown: sizes, annotations, clickable and missing states.";
BaseMarkdownImageStory.group = "Base";
BaseMarkdownImageStory.snippet = `<MarkdownImage
  annex={{
    id: "annex-1",
    href: "/content/annexes/b737/annex-1.png",
    width: 1200,
    height: 800,
    annotations: [],
  }}
  alt="Fuel panel"
  size="md"
  editable={false}
  onClick={(annex, editable) => {}}
/>`;
