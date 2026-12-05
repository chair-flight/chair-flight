import { PageBackground } from "../../../libs/ui/components/base/page-background";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePageBackgroundStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Background">
      <div className="relative isolate h-80 overflow-hidden contain-[layout]">
        <PageBackground />
      </div>
    </StoryBlock>
  </div>
);

BasePageBackgroundStory.title = "Page background";
BasePageBackgroundStory.about = "The patterned backdrop behind a page.";
BasePageBackgroundStory.group = "Base";
BasePageBackgroundStory.snippet = `<PageBackground />`;
