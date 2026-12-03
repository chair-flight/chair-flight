import { PageBackground3 } from "../../../libs/ui/components/outlines/page-background-3";
import { cn } from "../../../libs/ui/utils/cn";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsPplStory: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <PageBackground3
      className={cn(
        "absolute inset-0 -z-1 size-full text-accent opacity-[0.24]",
      )}
    />
  </div>
);

BackgroundsPplStory.title = "PPL";
BackgroundsPplStory.about = "Pattern behind the PPL pages.";
BackgroundsPplStory.group = "Backgrounds";
