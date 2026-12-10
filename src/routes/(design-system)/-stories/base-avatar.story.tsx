import { Avatar } from "../../../libs/ui/components/base/avatar";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseAvatarStory: Story = () => (
  <>
    <StoryBlock title="Sizes">
      <div className="flex items-center gap-3">
        <Avatar username="captain_ana" size="small" />
        <Avatar username="captain_ana" size="medium" />
        <Avatar username="captain_ana" size="large" />
      </div>
    </StoryBlock>
    <StoryBlock title="Initials">
      <div className="flex items-center gap-3">
        <Avatar username="fo_marco" />
        <Avatar username="atpl_jess" />
        <Avatar username="nav_nerd" />
        <Avatar username="met_mike" />
        <Avatar username={null} />
      </div>
    </StoryBlock>
    <StoryBlock title="Image">
      <Avatar
        username="captain_ana"
        size="medium"
        src="/favicon.svg"
        className="bg-paper"
      />
    </StoryBlock>
  </>
);

BaseAvatarStory.title = "Avatar";
BaseAvatarStory.about =
  "Profile picture from the login provider, or a coloured initial.";
BaseAvatarStory.group = "Base";
BaseAvatarStory.snippet = `<Avatar
  username="captain_ana"
  src="https://example.com/avatar.png"
  size="small"
  className=""
/>`;
