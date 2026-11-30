import { Logo } from "../../../libs/ui/components/base/logo";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const FoundationsLogoStory: Story = () => (
  <StoryBlock title="Default and large">
    <div className="flex items-center gap-6">
      <Logo />
      <Logo className="size-12" />
    </div>
  </StoryBlock>
);

FoundationsLogoStory.title = "Logo";
FoundationsLogoStory.about = "The brand mark.";
FoundationsLogoStory.group = "Foundations";
