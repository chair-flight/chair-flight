import { LandingPage } from "../../../libs/ui/components/containers/landing-page";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const ContainersLandingPageStory: Story = () => (
  <StoryBlock title="Explore content">
    <LandingPage.ExploreContent text="Explore content" onClick={() => {}} />
  </StoryBlock>
);

ContainersLandingPageStory.title = "Landing page";
ContainersLandingPageStory.about =
  "Title hero, explore prompt and full-height sections.";
ContainersLandingPageStory.group = "Containers";
