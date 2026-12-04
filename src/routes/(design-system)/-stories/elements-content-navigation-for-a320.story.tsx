import { ContentNavigationForA320 } from "../../../libs/ui/components/elements/content-navigation-for-a320";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { A320ContentNavigationChapterId } from "../../../libs/ui/components/elements/content-navigation-for-a320";
import type { ContentNavigationChapter } from "../../../libs/ui/components/elements/content-navigation-map";
import type { Story } from "../../../libs/ui/types/story";

const chapters: ContentNavigationChapter<A320ContentNavigationChapterId>[] = [
  {
    id: "01",
    label: "Air Cond/Press/Vent",
    numberOfQuestions: 37,
    to: STORY_LINK,
  },
  { id: "02", label: "AFS", numberOfQuestions: 48, to: STORY_LINK },
  { id: "03", label: "Comm", numberOfQuestions: 59, to: STORY_LINK },
  { id: "04", label: "Electrical", numberOfQuestions: 70, to: STORY_LINK },
  { id: "05", label: "Equipment", numberOfQuestions: 81, to: STORY_LINK },
  { id: "06", label: "Fire", numberOfQuestions: 92, to: STORY_LINK },
  {
    id: "07",
    label: "Flight Controls",
    numberOfQuestions: 103,
    to: STORY_LINK,
  },
  { id: "08", label: "Fuel", numberOfQuestions: 114, to: STORY_LINK },
  { id: "09", label: "Hyd", numberOfQuestions: 125, to: STORY_LINK },
  { id: "10", label: "Ice/Rain", numberOfQuestions: 46, to: STORY_LINK },
  {
    id: "11",
    label: "Indications",
    numberOfQuestions: 57,
    to: STORY_LINK,
  },
  {
    id: "12",
    label: "Landing Gear",
    numberOfQuestions: 68,
    to: STORY_LINK,
  },
  { id: "13", label: "Lights", numberOfQuestions: 79, to: STORY_LINK },
  { id: "14", label: "Nav", numberOfQuestions: 90, to: STORY_LINK },
  { id: "15", label: "Oxygen", numberOfQuestions: 101, to: STORY_LINK },
  {
    id: "16",
    label: "Pneumatics",
    numberOfQuestions: 112,
    to: STORY_LINK,
  },
  { id: "17", label: "APU", numberOfQuestions: 123, to: STORY_LINK },
  { id: "18", label: "Doors", numberOfQuestions: 44, to: STORY_LINK },
  {
    id: "19",
    label: "Power Plant",
    numberOfQuestions: 55,
    to: STORY_LINK,
  },
];

export const ElementsContentNavigationForA320Story: Story = () => (
  <StoryBlock title="Map">
    <ContentNavigationForA320 chapters={chapters} />
  </StoryBlock>
);

ElementsContentNavigationForA320Story.title = "Content navigation for A320";
ElementsContentNavigationForA320Story.about =
  "The 19 A320 chapters around the top-view aircraft. Hover a chapter to see the systems it covers. Shown from xl up; narrower screens get a plain list.";
ElementsContentNavigationForA320Story.group = "Elements";
ElementsContentNavigationForA320Story.snippet = `<ContentNavigationForA320
  chapters={[
    { id: "24", label: "Electrical power", numberOfQuestions: 28, to: STORY_LINK },
  ]}
  className="max-w-6xl"
/>`;
