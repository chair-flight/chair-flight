import { PageBackground1 } from "../../../libs/ui/components/outlines/page-background-1";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsPublicStory: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <PageBackground1 />
  </div>
);

BackgroundsPublicStory.title = "Public";
BackgroundsPublicStory.about = "Pattern and aircraft behind the Public pages.";
BackgroundsPublicStory.group = "Backgrounds";
