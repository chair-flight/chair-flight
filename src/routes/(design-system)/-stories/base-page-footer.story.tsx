import { PageFooter } from "../../../libs/ui/components/base/page-footer";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePageFooterStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Links">
      <div className="rounded-lg border border-rule">
        <PageFooter
          links={[
            { to: STORY_LINK.to, label: "Home" },
            { to: STORY_LINK.to, label: "Terms of service" },
            { to: STORY_LINK.to, label: "Privacy" },
          ]}
        />
      </div>
    </StoryBlock>
  </div>
);

BasePageFooterStory.title = "Page footer";
BasePageFooterStory.about =
  "A one-line row of links under a page, ending with the GitHub link.";
BasePageFooterStory.group = "Base";
BasePageFooterStory.snippet = `<PageFooter links={[{ to: "/question-banks", label: "Question banks" }]} />`;
