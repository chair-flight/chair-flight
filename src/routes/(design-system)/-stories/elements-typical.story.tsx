import { Typical } from "../../../libs/ui/components/elements/typical";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const STEPS = ["Airbus A320", 2000, "Boeing 737", 2000, "ATPL theory", 2000];

export const ElementsTypicalStory: Story = () => (
  <StoryBlock title="Cycling text">
    <p className="m-0 text-2xl font-bold">
      Study for <Typical steps={STEPS} className="text-accent" />
    </p>
  </StoryBlock>
);

ElementsTypicalStory.title = "Typical";
ElementsTypicalStory.about = "The typewriter headline.";
ElementsTypicalStory.group = "Elements";
ElementsTypicalStory.snippet = `<Typical
  steps={["Cleared to land", 1000, "Cleared for takeoff", 1000]}
  className="text-2xl"
/>`;
