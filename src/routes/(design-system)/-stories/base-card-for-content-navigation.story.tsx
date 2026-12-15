import { createLink } from "@tanstack/react-router";
import { CardForContentNavigation } from "../../../libs/ui/components/base/card-for-content-navigation";
import { B737Fuel } from "../../../libs/ui/components/outlines/b737-12-fuel";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const CardForContentNavigationLink = createLink(CardForContentNavigation);

export const BaseCardForContentNavigationStory: Story = () => (
  <>
    {(["left", "right"] as const).map((orientation) => (
      <StoryBlock key={orientation} title={orientation}>
        <div className="@container">
          <CardForContentNavigationLink
            id="12"
            title="Fuel"
            label="28 questions"
            icon={B737Fuel}
            orientation={orientation}
            className="max-w-xs"
            to="/question-banks/b737/chapters/$chapter"
            params={{ chapter: "12" }}
          />
        </div>
      </StoryBlock>
    ))}
    <StoryBlock title="compact">
      <div className="@container">
        <CardForContentNavigationLink
          id="08"
          title="Fuel"
          label="37 questions"
          icon={B737Fuel}
          orientation="left"
          size="compact"
          className="max-w-xs"
          to="/question-banks/a320/chapters/$chapter"
          params={{ chapter: "08" }}
        />
      </div>
    </StoryBlock>
  </>
);

BaseCardForContentNavigationStory.title = "Card for content navigation";
BaseCardForContentNavigationStory.about =
  "A content link with an icon, id, wrapping title and question count.";
BaseCardForContentNavigationStory.group = "Base";
BaseCardForContentNavigationStory.snippet = `const CardForContentNavigationLink = createLink(CardForContentNavigation);

<CardForContentNavigationLink
  id="12"
  title="Fuel"
  label="28 questions"
  icon={B737Fuel}
  orientation="left"
  size="compact"
  className="max-w-xs"
  to="/question-banks/b737/chapters/$chapter"
  params={{ chapter: "12" }}
/>`;
