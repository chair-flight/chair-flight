import { PublicHeader } from "../../../libs/ui/components/base/public-header";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePublicHeaderStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Home">
      <div className="rounded-lg border border-rule">
        <PublicHeader showGithubLink showOmniSearchButton showThemeButton />
      </div>
    </StoryBlock>
    <StoryBlock title="One breadcrumb">
      <div className="rounded-lg border border-rule">
        <PublicHeader
          showGithubLink
          showOmniSearchButton
          showThemeButton
          breadcrumbs={[{ label: "Blog" }]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Two breadcrumbs">
      <div className="rounded-lg border border-rule">
        <PublicHeader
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
    <StoryBlock title="Three breadcrumbs">
      <div className="rounded-lg border border-rule">
        <PublicHeader
          showOmniSearchButton
          showThemeButton
          breadcrumbs={[
            { label: "737", link: STORY_LINK },
            { label: "Chapters", link: STORY_LINK },
            { label: "Air Systems", mono: true },
          ]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Four breadcrumbs">
      <div className="rounded-lg border border-rule">
        <PublicHeader
          showOmniSearchButton
          showThemeButton
          breadcrumbs={[
            { label: "ATPL", link: STORY_LINK },
            { label: "Subjects", link: STORY_LINK },
            { label: "010", link: STORY_LINK },
            { label: "010.01", mono: true },
          ]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Menu">
      <div className="rounded-lg border border-rule">
        <PublicHeader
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
BasePublicHeaderStory.snippet = `<PublicHeader
  showGithubLink={true}
  showHamburgerMenu={true}
  showOmniSearchButton={true}
  showThemeButton={true}
  maxContentSize="7xl"
  breadcrumbs={[{ label: "737", link: STORY_LINK }]}
  className="sticky top-0"
/>`;
