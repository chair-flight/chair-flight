import { PageBackground5 } from "../../../libs/ui/components/outlines/page-background-5";
import { cn } from "../../../libs/ui/utils/cn";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsBoeing737Story: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <PageBackground5
      className={cn(
        "absolute inset-0 -z-1 size-full text-accent opacity-[0.24]",
      )}
    />
  </div>
);

BackgroundsBoeing737Story.title = "Boeing 737";
BackgroundsBoeing737Story.about = "Pattern behind the Boeing 737 pages.";
BackgroundsBoeing737Story.group = "Backgrounds";
