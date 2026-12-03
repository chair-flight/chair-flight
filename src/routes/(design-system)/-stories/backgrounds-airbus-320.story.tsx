import { PageBackground4 } from "../../../libs/ui/components/outlines/page-background-4";
import { cn } from "../../../libs/ui/utils/cn";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsAirbus320Story: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <PageBackground4
      className={cn(
        "absolute inset-0 -z-1 size-full text-accent opacity-[0.24]",
      )}
    />
  </div>
);

BackgroundsAirbus320Story.title = "Airbus A320";
BackgroundsAirbus320Story.about = "Pattern behind the Airbus A320 pages.";
BackgroundsAirbus320Story.group = "Backgrounds";
