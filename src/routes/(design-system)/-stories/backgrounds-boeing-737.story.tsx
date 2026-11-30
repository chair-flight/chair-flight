import { BackgroundForBoeing737QuestionBank } from "../../../libs/ui/components/backgrounds/background-for-boeing-737-question-bank";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsBoeing737Story: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <BackgroundForBoeing737QuestionBank className="opacity-30" />
  </div>
);

BackgroundsBoeing737Story.title = "Boeing 737";
BackgroundsBoeing737Story.about =
  "Pattern and aircraft behind the Boeing 737 pages.";
BackgroundsBoeing737Story.group = "Backgrounds";
