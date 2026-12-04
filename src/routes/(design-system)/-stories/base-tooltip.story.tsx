import { ButtonIcon } from "../../../libs/ui/components/base/button-icon";
import { Tooltip } from "../../../libs/ui/components/base/tooltip";
import { EyeIcon } from "../../../libs/ui/components/icons/eye-icon";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseTooltipStory: Story = () => (
  <StoryBlock title="Tooltip">
    <div className="flex flex-wrap items-center gap-6 p-6">
      <Tooltip label="Show answers" shortcut="a">
        <ButtonIcon label="Show answers">
          <EyeIcon />
        </ButtonIcon>
      </Tooltip>
      <Tooltip label="Info Panel" shortcut="i">
        <ButtonIcon label="Info Panel" active>
          <EyeIcon />
        </ButtonIcon>
      </Tooltip>
      <Tooltip label="Plain text, no shortcut">
        <ButtonIcon label="Plain">
          <EyeIcon />
        </ButtonIcon>
      </Tooltip>
    </div>
  </StoryBlock>
);

BaseTooltipStory.title = "Tooltip";
BaseTooltipStory.about =
  "A label that shows on hover or keyboard focus, with an optional shortcut.";
BaseTooltipStory.group = "Base";
BaseTooltipStory.snippet = `<Tooltip label="Shuffle" shortcut="S" className="ml-auto">
  <ButtonIcon label="Shuffle">
    <RefreshIcon />
  </ButtonIcon>
</Tooltip>`;
