import { Highlight } from "../../../libs/ui/components/base/highlight";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const TEXT = "Checking the hydraulic pressure after the engines are started.";

export const BaseHighlightStory: Story = () => (
  <div className="grid gap-6">
    <StoryBlock title="Exact words">
      <p className="m-0 text-sm">
        <Highlight highlight={["hydraulic", "pressure"]}>{TEXT}</Highlight>
      </p>
    </StoryBlock>
    <StoryBlock title="Text query">
      <p className="m-0 text-sm">
        <Highlight highlight="engines started">{TEXT}</Highlight>
      </p>
    </StoryBlock>
    <StoryBlock title="Word endings">
      <p className="m-0 text-sm">
        <Highlight highlight={["checks", "started"]}>{TEXT}</Highlight>
      </p>
    </StoryBlock>
    <StoryBlock title="No words">
      <p className="m-0 text-sm">
        <Highlight highlight={[]}>{TEXT}</Highlight>
      </p>
    </StoryBlock>
  </div>
);

BaseHighlightStory.title = "Highlight";
BaseHighlightStory.about = "Text with the matching search words marked.";
BaseHighlightStory.group = "Base";
BaseHighlightStory.snippet = `<Highlight highlight={["lift", "drag"]}>
  Lift acts at right angles to the airflow, drag along it.
</Highlight>`;
