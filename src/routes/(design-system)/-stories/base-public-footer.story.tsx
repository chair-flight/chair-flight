import { PublicFooter } from "../../../libs/ui/components/base/public-footer";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePublicFooterStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Links">
      <div className="rounded-lg border border-rule">
        <PublicFooter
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

BasePublicFooterStory.title = "Public footer";
BasePublicFooterStory.about = "A one-line row of links under a public page.";
BasePublicFooterStory.group = "Base";
BasePublicFooterStory.snippet = `<PublicFooter links={[{ to: "/question-banks", label: "Question banks" }]} />`;
