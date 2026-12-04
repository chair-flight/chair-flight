import { Breadcrumbs } from "../../../libs/ui/components/base/breadcrumbs";
import { App } from "../../../libs/ui/components/elements/app";
import { BookIcon } from "../../../libs/ui/components/icons/book-icon";
import { HelpIcon } from "../../../libs/ui/components/icons/help-icon";
import { PlayIcon } from "../../../libs/ui/components/icons/play-icon";
import { cn } from "../../../libs/ui/utils/cn";
import { STORY_LINK, StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const ElementsAppStory: Story = () => (
  <>
    <StoryBlock title="Default">
      <div
        className={cn(
          "h-[520px] overflow-hidden [&>div]:h-full! rounded-lg border border-rule",
          "[transform:translateZ(0)]",
        )}
      >
        <App
          sidebar={[
            { icon: BookIcon, label: "Home", link: { to: "/" }, exact: true },
            { icon: HelpIcon, label: "Questions", link: STORY_LINK },
            { icon: PlayIcon, label: "Tests", link: STORY_LINK },
            { icon: BookIcon, label: "Student notes", link: STORY_LINK },
          ]}
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: "ATPL", link: STORY_LINK },
                { label: "Questions", link: STORY_LINK },
                { label: "QDS1" },
              ]}
            />
          }
        >
          <p className="m-0 p-6 text-center text-sm text-muted">
            Page content scrolls here. Collapse the sidebar with the button at
            the bottom; on a phone it becomes an overlay opened from the header.
          </p>
        </App>
      </div>
    </StoryBlock>
  </>
);

ElementsAppStory.title = "App";
ElementsAppStory.about =
  "The sidebar, header and scrolling main area around every module.";
ElementsAppStory.group = "Elements";
ElementsAppStory.snippet = `<App
  sidebar={[{ label: "Home", icon: HomeIcon, link: STORY_LINK, exact: true }]}
  breadcrumbs={<Breadcrumbs items={[{ label: "Backoffice" }]} />}
>
  Page content
</App>`;
