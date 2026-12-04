import { useState } from "react";
import { TestMaker } from "../../../libs/ui/components/elements/test-maker";
import { cn } from "../../../libs/ui/utils/cn";
import { StoryBlock } from "../-components/story-block";
import { STORY_SUBJECTS } from "../-mock-data/design-system-mock-data";
import type { TestMakerConfig } from "../../../libs/ui/components/elements/test-maker";
import type { Story } from "../../../libs/ui/types/story";

export const ElementsTestMakerStory: Story = () => {
  const [config, setConfig] = useState<TestMakerConfig>();

  return (
    <StoryBlock title="Test configuration">
      <div className="flex flex-col gap-4">
        <div className="h-[760px] overflow-hidden rounded-lg border border-rule">
          <TestMaker
            subjects={STORY_SUBJECTS}
            submitting={false}
            error=""
            onSubmit={setConfig}
          />
        </div>
        <pre
          className={cn(
            "m-0 overflow-auto rounded-lg border border-rule bg-paper p-3",
            "text-xs",
          )}
        >
          {config
            ? JSON.stringify(config, null, 2)
            : "Submit to see the config"}
        </pre>
      </div>
    </StoryBlock>
  );
};

ElementsTestMakerStory.title = "Test maker";
ElementsTestMakerStory.about =
  "The form that configures a new test: mode, subject, chapters, size.";
ElementsTestMakerStory.group = "Elements";
ElementsTestMakerStory.snippet = `<TestMaker
  subjects={[
    {
      id: "010",
      shortName: "Air law",
      numberOfExamQuestions: 44,
      chapters: [
        {
          id: "010.01",
          text: "ICAO",
          numberOfQuestions: 40,
          sections: [
            { id: "010.01.01", text: "Chicago", numberOfQuestions: 12 },
          ],
        },
      ],
    },
  ]}
  submitting={false}
  error=""
  wide={true}
  onSubmit={({ mode, subject, learningObjectiveIds, numberOfQuestions }) => {}}
/>`;
