import { CardWithOutline } from "../../../libs/ui/components/base/card-with-outline";
import { AirplaneAirbus320 } from "../../../libs/ui/components/outlines/airplane-airbus-320";
import { AirplaneBoeing737 } from "../../../libs/ui/components/outlines/airplane-boeing-737";
import { AirplaneCessna172 } from "../../../libs/ui/components/outlines/airplane-cessna-172";
import { AirplaneTecnamP2006t } from "../../../libs/ui/components/outlines/airplane-tecnam-p2006t";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseCardWithOutlineStory: Story = () => (
  <div className="grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
    <StoryBlock title="Outline bottom right">
      <div className="flex flex-col gap-4">
        <CardWithOutline
          kind="ATPL (A)"
          title="ECQB 2026"
          outline={AirplaneTecnamP2006t}
          outlinePosition="bottom-right"
          detail="2437 questions"
          link={STORY_LINK}
        />
        <CardWithOutline
          kind="PPL (A)"
          title="ECQB 2020"
          outline={AirplaneCessna172}
          outlinePosition="bottom-right"
          detail="1204 questions"
          link={STORY_LINK}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Outline bottom">
      <div className="flex flex-col gap-4">
        <CardWithOutline
          kind="Type rating"
          title="A320"
          outline={AirplaneAirbus320}
          outlinePosition="bottom"
          detail="845 questions"
          link={STORY_LINK}
        />
        <CardWithOutline
          kind="Type rating"
          title="737"
          outline={AirplaneBoeing737}
          outlinePosition="bottom"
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
