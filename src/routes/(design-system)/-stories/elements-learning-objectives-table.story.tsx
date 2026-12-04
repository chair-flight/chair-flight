import { LearningObjectivesTable } from "../../../libs/ui/components/elements/learning-objectives-table";
import { StoryBlock } from "../-components/story-block";
import {
  STORY_LEARNING_OBJECTIVE_COURSES,
  STORY_LEARNING_OBJECTIVES,
} from "../-mock-data/design-system-mock-data";
import type { Story } from "../../../libs/ui/types/story";

export const ElementsLearningObjectivesTableStory: Story = () => (
  <div className="flex flex-col gap-8">
    <StoryBlock title="Default">
      <div className="h-96">
        <LearningObjectivesTable
          items={STORY_LEARNING_OBJECTIVES}
          courses={STORY_LEARNING_OBJECTIVE_COURSES}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Highlight and filter">
      <div className="h-96">
        <LearningObjectivesTable
          items={STORY_LEARNING_OBJECTIVES}
          highlight="atmosphere"
          filterItems={["050", "050.01", "050.01.01"]}
          courses={STORY_LEARNING_OBJECTIVE_COURSES}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Loading">
      <div className="h-96">
        <LearningObjectivesTable
          loading
          items={[]}
          courses={STORY_LEARNING_OBJECTIVE_COURSES}
        />
      </div>
    </StoryBlock>
  </div>
);

ElementsLearningObjectivesTableStory.title = "Learning objectives table";
ElementsLearningObjectivesTableStory.about =
  "Learning objectives as a collapsible, searchable tree.";
ElementsLearningObjectivesTableStory.group = "Elements";
ElementsLearningObjectivesTableStory.snippet = `<LearningObjectivesTable
  items={[
    {
      id: "010.01",
      parentId: null,
      level: 1,
      text: "International law",
      items: ["Chicago Convention"],
      source: "EASA",
      courses: ["atpl"],
      numberOfQuestions: 12,
      link: STORY_LINK,
    },
  ]}
  courses={[{ id: "atpl", text: "ATPL(A)" }]}
  highlight="law"
  filterItems={["010.01"]}
  loading={false}
/>`;
