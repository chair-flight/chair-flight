import { ButtonSearchBar } from "../../../libs/ui/components/base/button-search-bar";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseButtonSearchBarStory: Story = () => (
  <StoryBlock title="Default">
    <div className="max-w-md">
      <ButtonSearchBar label="Search" />
    </div>
  </StoryBlock>
);

BaseButtonSearchBarStory.title = "Button search bar";
BaseButtonSearchBarStory.about =
  "A search bar look-alike that acts as a button or link.";
BaseButtonSearchBarStory.group = "Base";
