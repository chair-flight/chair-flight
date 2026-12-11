import { PageHeader } from "../../../libs/ui/components/base/page-header";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BasePageHeaderStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Home">
      <div className="transform-gpu border border-rule [&_header]:border-b-0">
        <PageHeader showAccountButton showOmniSearchButton showThemeButton />
      </div>
    </StoryBlock>
    <StoryBlock title="One breadcrumb">
      <div className="transform-gpu border border-rule [&_header]:border-b-0">
        <PageHeader
          showAccountButton
          showOmniSearchButton
          showThemeButton
          breadcrumbs={[{ label: "Blog" }]}
        />
      </div>
    </StoryBlock>
    <StoryBlock title="Two breadcrumbs">
      <div className="transform-gpu border border-rule [&_header]:border-b-0">
        <PageHeader
          showAccountButton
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
      <div className="transform-gpu border border-rule [&_header]:border-b-0">
        <PageHeader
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
      <div className="transform-gpu border border-rule [&_header]:border-b-0">
        <PageHeader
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
      <div className="transform-gpu border border-rule [&_header]:border-b-0">
        <PageHeader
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

BasePageHeaderStory.title = "Page header";
BasePageHeaderStory.about =
  "The top bar of a page, with breadcrumbs and actions.";
BasePageHeaderStory.group = "Base";
BasePageHeaderStory.snippet = `<PageHeader
  showAccountButton={true}
  showHamburgerMenu={true}
  showOmniSearchButton={true}
  showThemeButton={true}
  breadcrumbs={[{ label: "737", link: STORY_LINK }]}
  className="max-md:hidden"
/>`;
