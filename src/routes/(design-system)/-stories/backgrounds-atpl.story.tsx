import { BackgroundForAtplQuestionBank } from "../../../libs/ui/components/backgrounds/background-for-atpl-question-bank";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsAtplStory: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <BackgroundForAtplQuestionBank className="opacity-30" />
  </div>
);

BackgroundsAtplStory.title = "ATPL";
BackgroundsAtplStory.about = "Pattern and aircraft behind the ATPL pages.";
BackgroundsAtplStory.group = "Backgrounds";
