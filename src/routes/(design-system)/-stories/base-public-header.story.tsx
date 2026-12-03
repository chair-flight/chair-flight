import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePublicHeaderStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Home">
      <div className="rounded-lg border border-rule">
        <PublicHeader
          showLogo
          showQuickLinks
          quickLinks={[
            { label: "Blog", to: STORY_LINK.to },
            { label: "Question Banks", to: STORY_LINK.to },
          ]}
          showGithubLink
          showOmniSearchButton
          showThemeButton
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Breadcrumbs">
      <div className="rounded-lg border border-rule">
        <PublicHeader
          showBreadcrumbs
          showLogo
          showGithubLink
          showOmniSearchButton
          showThemeButton
          breadcrumbs={[
            { label: "Blog", link: STORY_LINK },
            { label: "Post title" },
          ]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Menu">
      <div className="rounded-lg border border-rule">
        <PublicHeader
          showBreadcrumbs
          showLogo
          showHamburgerMenu
          showOmniSearchButton
          showThemeButton
          breadcrumbs={[
            { label: "ATPL", link: STORY_LINK },
            { label: "010.01", mono: true },
          ]}
        />
      </div>
    </StoryBlock>
  </div>
);

BasePublicHeaderStory.title = "Public header";
BasePublicHeaderStory.about =
  "The top bar of the public pages, with breadcrumbs and actions.";
BasePublicHeaderStory.group = "Base";
