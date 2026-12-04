import { ContentNavigationForPplA } from "../../../libs/ui/components/elements/content-navigation-for-ppl-a";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { PplAContentNavigationSubjectId } from "../../../libs/ui/components/elements/content-navigation-for-ppl-a";
import type { ContentNavigationChapter } from "../../../libs/ui/components/elements/content-navigation-map";
import type { Story } from "../../../libs/ui/types/story";

const chapters: ContentNavigationChapter<PplAContentNavigationSubjectId>[] = [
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
  <StoryBlock title="Map">
    <ContentNavigationForPplA chapters={chapters} />
  </StoryBlock>
);

ElementsContentNavigationForPplAStory.title = "Content navigation for PPL(A)";
ElementsContentNavigationForPplAStory.about =
  "The 9 PPL(A) subjects around the flight scene. Hover a subject to see its line and feature. Shown from xl up; narrower screens get a plain list.";
ElementsContentNavigationForPplAStory.group = "Elements";
ElementsContentNavigationForPplAStory.snippet = `<ContentNavigationForPplA
  chapters={[
    { id: "01", label: "Air law", numberOfQuestions: 28, to: STORY_LINK },
  ]}
  className="max-w-6xl"
/>`;
