import { ButtonIcon } from "../../../libs/ui/components/base/button-icon";
import { MenuIcon } from "../../../libs/ui/components/icons/menu-icon";
import { MoreIcon } from "../../../libs/ui/components/icons/more-icon";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseButtonIconStory: Story = () => (
  <div className="flex max-w-xl flex-col gap-8">
    <StoryBlock title="Variants">
      <div className="flex flex-wrap items-center gap-3">
        <ButtonIcon label="More actions" variant="default">
          <MoreIcon />
        </ButtonIcon>
        <ButtonIcon label="Menu" variant="borderless">
          <MenuIcon />
        </ButtonIcon>
      </div>
    </StoryBlock>
    <StoryBlock title="Disabled">
      <div className="flex flex-wrap items-center gap-3">
        <ButtonIcon label="More actions" variant="default" disabled>
          <MoreIcon />
        </ButtonIcon>
        <ButtonIcon label="Menu" variant="borderless" disabled>
          <MenuIcon />
        </ButtonIcon>
      </div>
    </StoryBlock>
  </div>
);

BaseButtonIconStory.title = "Button icon";
BaseButtonIconStory.about = "The icon inside a button, sized to it.";
BaseButtonIconStory.group = "Base";
BaseButtonIconStory.snippet = `<ButtonIcon
  label="More actions"
  variant="default"
  active={false}
  disabled={false}
  type="button"
  className="md:hidden"
  onClick={() => {}}
>
  <MoreIcon />
</ButtonIcon>`;
