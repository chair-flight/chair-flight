import { AnnunciatorLight } from "../../../libs/ui/components/base/annunciator-light";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseAnnunciatorLightStory: Story = () => (
  <StoryBlock title="Examples">
    <div className="flex flex-wrap items-center gap-4">
      <AnnunciatorLight label="LOW/PRESSURE" colour="amber" />
      <AnnunciatorLight label="RF" colour="white" />
      <AnnunciatorLight label="FIRE" colour="red" />
      <AnnunciatorLight label="ON" colour="green" />
      <AnnunciatorLight label="ARM" colour="blue" />
    </div>
  </StoryBlock>
);

BaseAnnunciatorLightStory.title = "Annunciator light";
BaseAnnunciatorLightStory.about =
  "A lit cockpit light, one or two lines, in five colours.";
BaseAnnunciatorLightStory.group = "Base";
BaseAnnunciatorLightStory.snippet = `<AnnunciatorLight label="MASTER CAUTION" colour="amber" />`;
