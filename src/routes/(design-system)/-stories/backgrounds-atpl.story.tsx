import { PageBackground2 } from "../../../libs/ui/components/outlines/page-background-2";
import { cn } from "../../../libs/ui/utils/cn";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsAtplStory: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <PageBackground2
      className={cn(
        "absolute inset-0 -z-1 size-full text-accent opacity-[0.24]",
      )}
    />
  </div>
);

BackgroundsAtplStory.title = "ATPL";
BackgroundsAtplStory.about = "Pattern behind the ATPL pages.";
BackgroundsAtplStory.group = "Backgrounds";
