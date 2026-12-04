import { ContentNavigationForB737 } from "../../../libs/ui/components/elements/content-navigation-for-b737";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { B737ContentNavigationChapterId } from "../../../libs/ui/components/elements/content-navigation-for-b737";
import type { ContentNavigationChapter } from "../../../libs/ui/components/elements/content-navigation-map";
import type { Story } from "../../../libs/ui/types/story";

const chapters: ContentNavigationChapter<B737ContentNavigationChapterId>[] = [
  {
    id: "01",
    label: "Airplane General",
    numberOfQuestions: 37,
    to: STORY_LINK,
  },
  {
    id: "02",
    label: "Air Systems",
    numberOfQuestions: 48,
    to: STORY_LINK,
  },
  {
    id: "03",
    label: "Anti-Ice & Rain",
    numberOfQuestions: 59,
    to: STORY_LINK,
  },
  {
    id: "04",
    label: "Automatic Flight",
    numberOfQuestions: 70,
    to: STORY_LINK,
  },
  {
    id: "05",
    label: "Communications",
    numberOfQuestions: 81,
    to: STORY_LINK,
  },
  { id: "06", label: "Electrical", numberOfQuestions: 92, to: STORY_LINK },
  {
    id: "07",
    label: "Engines, APU",
    numberOfQuestions: 103,
    to: STORY_LINK,
  },
  {
    id: "08",
    label: "Fire Protection",
    numberOfQuestions: 114,
    to: STORY_LINK,
  },
  {
    id: "09",
    label: "Flight Controls",
    numberOfQuestions: 125,
    to: STORY_LINK,
  },
  {
    id: "10",
    label: "Flight Instruments & Displays",
    numberOfQuestions: 46,
    to: STORY_LINK,
  },
  {
    id: "11",
    label: "Flight Management & NAV",
    numberOfQuestions: 57,
    to: STORY_LINK,
  },
  { id: "12", label: "Fuel", numberOfQuestions: 68, to: STORY_LINK },
  { id: "13", label: "Hydraulics", numberOfQuestions: 79, to: STORY_LINK },
  {
    id: "14",
    label: "Landing Gear",
    numberOfQuestions: 90,
    to: STORY_LINK,
  },
  {
    id: "15",
    label: "Warning Systems",
    numberOfQuestions: 101,
    to: STORY_LINK,
  },
];

export const ElementsContentNavigationForB737Story: Story = () => (
  <StoryBlock title="Map">
    <ContentNavigationForB737 chapters={chapters} />
  </StoryBlock>
);

ElementsContentNavigationForB737Story.title = "Content navigation for B737";
ElementsContentNavigationForB737Story.about =
  "The 15 737 chapters around the top-view aircraft. Hover a chapter to see the systems it covers. Shown from xl up; narrower screens get a plain list.";
ElementsContentNavigationForB737Story.group = "Elements";
ElementsContentNavigationForB737Story.snippet = `<ContentNavigationForB737
  chapters={[
    { id: "12", label: "Fuel", numberOfQuestions: 28, to: STORY_LINK },
  ]}
  className="max-w-6xl"
/>`;
