import { BackgroundForPublic } from "../../../libs/ui/components/backgrounds/background-for-public";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsPublicStory: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <BackgroundForPublic />
  </div>
);

BackgroundsPublicStory.title = "Public";
BackgroundsPublicStory.about = "Pattern and aircraft behind the Public pages.";
BackgroundsPublicStory.group = "Backgrounds";
