import { CardWithOutline } from "../../../libs/ui/components/base/card-with-outline";
import { GraphicAirplaneAirbus320Side } from "../../../libs/ui/components/outlines/graphic-airplane-airbus-320-side";
import { GraphicAirplaneBoeing737Side } from "../../../libs/ui/components/outlines/graphic-airplane-boeing-737-side";
import { GraphicAirplaneCessna172Side } from "../../../libs/ui/components/outlines/graphic-airplane-cessna-172-side";
import { GraphicAirplaneTecnamP2006tSide } from "../../../libs/ui/components/outlines/graphic-airplane-tecnam-p2006t-side";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseCardWithOutlineStory: Story = () => (
  <div className="grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
    <StoryBlock title="Default">
      <div className="flex flex-col gap-4">
        <CardWithOutline
          kind="ATPL (A)"
          title="ECQB 2026"
          outline={GraphicAirplaneTecnamP2006tSide}
          detail="2437 questions"
          link={STORY_LINK}
        />
        <CardWithOutline
          kind="PPL (A)"
          title="ECQB 2020"
          outline={GraphicAirplaneCessna172Side}
          detail="1204 questions"
          link={STORY_LINK}
        />
        <CardWithOutline
          kind="Type rating"
          title="A320"
          outline={GraphicAirplaneAirbus320Side}
          detail="845 questions"
          link={STORY_LINK}
        />
        <CardWithOutline
          kind="Type rating"
          title="737"
          outline={GraphicAirplaneBoeing737Side}
          detail="612 questions"
          link={STORY_LINK}
        />
      </div>
    </StoryBlock>
  </div>
);

BaseCardWithOutlineStory.title = "Card with outline";
BaseCardWithOutlineStory.about =
  "A linked card with a title, detail text and an outline illustration.";
BaseCardWithOutlineStory.group = "Base";
