import { Button } from "../../../libs/ui/components/base/button";
import { PlayIcon } from "../../../libs/ui/components/icons/play-icon";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseButtonStory: Story = () => (
  <div className="flex max-w-xl flex-col gap-8">
    <StoryBlock title="Variants">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Default</Button>
        <Button variant="primary">Primary</Button>
        <Button variant="success">Success</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="warning">Warning</Button>
      </div>
    </StoryBlock>
    <StoryBlock title="Disabled">
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled>Default</Button>
        <Button variant="primary" disabled>
          Primary
        </Button>
        <Button variant="danger" disabled>
          Danger
        </Button>
      </div>
    </StoryBlock>
    <StoryBlock title="Sizes">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Small</Button>
        <Button size="medium">Medium</Button>
        <Button size="large" variant="primary">
          <PlayIcon size={20} />
          Large
        </Button>
      </div>
    </StoryBlock>
  </div>
);

BaseButtonStory.title = "Button";
BaseButtonStory.about =
  "Outline and solid buttons with variants, sizes, and icons.";
BaseButtonStory.group = "Base";
BaseButtonStory.snippet = `<Button
  variant="primary"
  size="medium"
  href="/question-banks"
  disabled={false}
  type="button"
  className="w-full"
  onClick={() => {}}
>
  <PlayIcon size={20} />
  Start
</Button>`;
