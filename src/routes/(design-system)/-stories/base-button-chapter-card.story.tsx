import { createLink } from "@tanstack/react-router";
import { ButtonChapterCard } from "../../../libs/ui/components/base/button-chapter-card";
import { B737Fuel } from "../../../libs/ui/components/outlines/b737-12-fuel";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const ButtonChapterCardLink = createLink(ButtonChapterCard);

export const BaseButtonChapterCardStory: Story = () => (
  <>
    {(["left", "right"] as const).map((orientation) => (
      <StoryBlock key={orientation} title={orientation}>
        <div className="@container">
          <ButtonChapterCardLink
            icon={B737Fuel}
            name="Fuel"
            chapterId="12"
            numberOfQuestions={28}
            orientation={orientation}
            className="max-w-xs"
            to="/question-banks/$questionBank/content/$contentId"
            params={{ questionBank: "b737", contentId: "b737.12" }}
          />
        </div>
      </StoryBlock>
    ))}
    <StoryBlock title="compact">
      <div className="@container">
        <ButtonChapterCardLink
          icon={B737Fuel}
          name="Fuel"
          chapterId="08"
          numberOfQuestions={37}
          orientation="left"
          size="compact"
          className="max-w-xs"
          to="/question-banks/$questionBank/content/$contentId"
          params={{ questionBank: "a320", contentId: "a320.08" }}
        />
      </div>
    </StoryBlock>
  </>
);

BaseButtonChapterCardStory.title = "Button chapter card";
BaseButtonChapterCardStory.about =
  "A chapter link with an icon, name, number and question count.";
BaseButtonChapterCardStory.group = "Base";
