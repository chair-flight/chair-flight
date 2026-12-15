import { ContentNavigationForPplA } from "../../../libs/ui/components/elements/content-navigation-for-ppl-a";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { ComponentProps } from "react";
import type { Story } from "../../../libs/ui/types/story";

const chapters: ComponentProps<typeof ContentNavigationForPplA>["chapters"] = [
  {
    id: "01",
    label: "Air Law and ATC Procedures",
    numberOfQuestions: 37,
    to: STORY_LINK,
  },
  {
    id: "02",
    label: "Human Performance",
    numberOfQuestions: 48,
    to: STORY_LINK,
  },
  { id: "03", label: "Meteorology", numberOfQuestions: 59, to: STORY_LINK },
  { id: "04", label: "Communications", numberOfQuestions: 70, to: STORY_LINK },
  {
    id: "05",
    label: "Principles of Flight",
    numberOfQuestions: 81,
    to: STORY_LINK,
  },
  {
    id: "06",
    label: "Operational Procedures",
    numberOfQuestions: 92,
    to: STORY_LINK,
  },
  {
    id: "07",
    label: "Flight Performance and Planning",
    numberOfQuestions: 103,
    to: STORY_LINK,
  },
  {
    id: "08",
    label: "Aircraft General Knowledge",
    numberOfQuestions: 114,
    to: STORY_LINK,
  },
  { id: "09", label: "Navigation", numberOfQuestions: 125, to: STORY_LINK },
];

export const ElementsContentNavigationForPplAStory: Story = () => (
  <StoryBlock title="Airfield circuit">
    <ContentNavigationForPplA chapters={chapters} />
  </StoryBlock>
);

ElementsContentNavigationForPplAStory.title = "Content navigation for PPL(A)";
ElementsContentNavigationForPplAStory.about =
  "Hover or focus one of the 9 subject cards to trace the circuit, see how wind moves the windsock or follow airflow over the wing. The scene appears on extra-large screens.";
ElementsContentNavigationForPplAStory.group = "Elements";
ElementsContentNavigationForPplAStory.snippet = `<ContentNavigationForPplA
  chapters={[
    { id: "01", label: "Air law", numberOfQuestions: 28, to: STORY_LINK },
  ]}
  className="max-w-6xl"
/>`;
