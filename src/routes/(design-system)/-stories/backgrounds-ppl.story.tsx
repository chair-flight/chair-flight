import { BackgroundForPplQuestionBank } from "../../../libs/ui/components/backgrounds/background-for-ppl-question-bank";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsPplStory: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <BackgroundForPplQuestionBank className="opacity-30" />
  </div>
);

BackgroundsPplStory.title = "PPL";
BackgroundsPplStory.about = "Pattern and aircraft behind the PPL pages.";
BackgroundsPplStory.group = "Backgrounds";
