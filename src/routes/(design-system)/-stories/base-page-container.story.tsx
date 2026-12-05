import { PageContainer } from "../../../libs/ui/components/base/page-container";
import { PageMain } from "../../../libs/ui/components/base/page-main";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const rows = Array.from({ length: 12 }, (_, index) => `Row ${index + 1}`);

export const BasePageContainerStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Fixed height">
      <PageContainer type="fixed-height" className="h-80! border border-rule">
        <PageMain>
          {rows.map((row) => (
            <p key={row} className="m-0 border-b border-rule p-2">
              {row}
            </p>
          ))}
        </PageMain>
      </PageContainer>
    </StoryBlock>
    <StoryBlock title="Scroll">
      <PageContainer type="scroll" className="min-h-80! border border-rule">
        <PageMain>
          {rows.map((row) => (
            <p key={row} className="m-0 border-b border-rule">
              {row}
            </p>
          ))}
        </PageMain>
      </PageContainer>
    </StoryBlock>
  </div>
);

BasePageContainerStory.title = "Page container";
BasePageContainerStory.about =
  "The root of a page, either locked to the screen or growing with it.";
BasePageContainerStory.group = "Base";
BasePageContainerStory.snippet = `<PageContainer type="fixed-height" className="bg-paper">
  <PageMain>{children}</PageMain>
</PageContainer>`;
