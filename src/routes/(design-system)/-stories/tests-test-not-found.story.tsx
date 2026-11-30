import { TestNotFound } from "../../../libs/ui/components/tests/test-not-found";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const TestsTestNotFoundStory: Story = () => (
  <StoryBlock title="Default">
    <div className="h-[360px] overflow-hidden rounded-lg border border-rule">
      <TestNotFound />
    </div>
  </StoryBlock>
);

TestsTestNotFoundStory.title = "Test not found";
TestsTestNotFoundStory.about =
  "Shown when the stored test is missing or mismatched.";
TestsTestNotFoundStory.group = "Tests";
