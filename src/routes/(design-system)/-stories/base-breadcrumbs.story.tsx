import { Breadcrumbs } from "../../../libs/ui/components/base/breadcrumbs";
import { cn } from "../../../libs/ui/utils/cn";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseBreadcrumbsStory: Story = () => (
  <div className="flex max-w-2xl flex-col gap-6">
    <StoryBlock
      title="Trail"
      note="The last crumb has no link: it is the current page."
    >
      <div
        className={cn(
          "flex h-12 items-center rounded-lg border border-rule bg-paper",
          "px-4",
        )}
      >
        <Breadcrumbs
          items={[
            { label: "737", link: STORY_LINK },
            { label: "Student notes", link: STORY_LINK },
            { label: "Hydraulics" },
          ]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Long trail">
      <div
        className={cn(
          "flex h-12 items-center rounded-lg border border-rule bg-paper",
          "px-4",
        )}
      >
        <Breadcrumbs
          items={[
            { label: "ATPL", link: STORY_LINK },
            { label: "Questions", link: STORY_LINK },
            { label: "010", link: STORY_LINK },
            { label: "010.11", link: STORY_LINK },
            { label: "QCJDM", mono: true },
          ]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Single crumb">
      <div
        className={cn(
          "flex h-12 items-center rounded-lg border border-rule bg-paper",
          "px-4",
        )}
      >
        <Breadcrumbs items={[{ label: "Backoffice", link: STORY_LINK }]} />
      </div>
    </StoryBlock>
  </div>
);

BaseBreadcrumbsStory.title = "Breadcrumbs";
BaseBreadcrumbsStory.about = "The trail of parent pages in the header.";
BaseBreadcrumbsStory.group = "Base";
BaseBreadcrumbsStory.snippet = `<Breadcrumbs
  items={[
    { label: "ATPL", link: STORY_LINK },
    { label: "Questions", link: STORY_LINK },
    { label: "010", link: STORY_LINK },
    { label: "010.11", link: STORY_LINK },
    { label: "QCJDM", mono: true },
  ]}
/>`;
