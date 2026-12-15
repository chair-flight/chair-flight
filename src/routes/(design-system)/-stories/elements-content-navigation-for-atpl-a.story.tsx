import { ContentNavigationForAtplA } from "../../../libs/ui/components/elements/content-navigation-for-atpl-a";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { ComponentProps } from "react";
import type { Story } from "../../../libs/ui/types/story";

const chapters: ComponentProps<typeof ContentNavigationForAtplA>["chapters"] = [
  { id: "010", label: "Air Law", numberOfQuestions: 37, to: STORY_LINK },
  {
    id: "021",
    label: "Aircraft General Knowledge",
    numberOfQuestions: 48,
    to: STORY_LINK,
  },
  { id: "022", label: "Instruments", numberOfQuestions: 59, to: STORY_LINK },
  {
    id: "031",
    label: "Mass and Balance",
    numberOfQuestions: 70,
    to: STORY_LINK,
  },
  { id: "032", label: "Performance", numberOfQuestions: 81, to: STORY_LINK },
  {
    id: "033",
    label: "Flight Planning and Monitoring",
    numberOfQuestions: 92,
    to: STORY_LINK,
  },
  {
    id: "040",
    label: "Human Performance and Limitations",
    numberOfQuestions: 103,
    to: STORY_LINK,
  },
  { id: "050", label: "Meteorology", numberOfQuestions: 114, to: STORY_LINK },
  {
    id: "061",
    label: "General Navigation",
    numberOfQuestions: 125,
    to: STORY_LINK,
  },
  {
    id: "062",
    label: "Radio Navigation",
    numberOfQuestions: 46,
    to: STORY_LINK,
  },
  {
    id: "070",
    label: "Operational Procedures",
    numberOfQuestions: 57,
    to: STORY_LINK,
  },
  {
    id: "081",
    label: "Principles of Flight",
    numberOfQuestions: 68,
    to: STORY_LINK,
  },
  { id: "090", label: "Communications", numberOfQuestions: 79, to: STORY_LINK },
];

export const ElementsContentNavigationForAtplAStory: Story = () => (
  <StoryBlock title="Jet departure">
    <ContentNavigationForAtplA chapters={chapters} />
  </StoryBlock>
);

ElementsContentNavigationForAtplAStory.title = "Content navigation for ATPL(A)";
ElementsContentNavigationForAtplAStory.about =
  "Hover or focus Meteorology to see the storm light up the airfield, or Principles of Flight to follow the airflow over the wing. All 13 subjects have an illustration on extra-large screens.";
ElementsContentNavigationForAtplAStory.group = "Elements";
ElementsContentNavigationForAtplAStory.snippet = `<ContentNavigationForAtplA
  chapters={[
    { id: "050", label: "Meteorology", numberOfQuestions: 114, to: STORY_LINK },
  ]}
  className="max-w-6xl"
/>`;
