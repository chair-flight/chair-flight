import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageMain } from "../../../libs/ui/components/base/page-main";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePageMainStory: Story = () => (
  <div className="flex flex-col gap-6">
    <StoryBlock title="In a fixed height page">
      <PageContainer type="fixed-height" className="h-60! border border-rule">
        <PageMain>
          <div className="flex-1 border border-dashed border-accent">
            Content
          </div>
        </PageMain>
      </PageContainer>
    </StoryBlock>
    <StoryBlock title="In a scroll page">
      <PageContainer type="scroll" className="min-h-60! border border-rule">
        <PageMain>
          <div className="border border-dashed border-accent">Content</div>
          <div className="border border-dashed border-accent">Content</div>
        </PageMain>
      </PageContainer>
    </StoryBlock>
  </div>
);

BasePageMainStory.title = "Page main";
BasePageMainStory.about =
  "The main region of a page, styled by the type of its page container.";
BasePageMainStory.group = "Base";
BasePageMainStory.snippet = `<PageMain className="overflow-hidden">{children}</PageMain>`;
