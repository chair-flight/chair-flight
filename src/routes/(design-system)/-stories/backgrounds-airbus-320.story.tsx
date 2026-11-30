import { BackgroundForAirbus320QuestionBank } from "../../../libs/ui/components/backgrounds/background-for-airbus-320-question-bank";
import type { Story } from "../../../libs/ui/types/story";

export const BackgroundsAirbus320Story: Story = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <BackgroundForAirbus320QuestionBank className="opacity-30" />
  </div>
);

BackgroundsAirbus320Story.title = "Airbus A320";
BackgroundsAirbus320Story.about =
  "Pattern and aircraft behind the Airbus A320 pages.";
BackgroundsAirbus320Story.group = "Backgrounds";
