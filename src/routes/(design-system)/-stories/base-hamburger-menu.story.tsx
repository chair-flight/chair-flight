import { useState } from "react";
import { Button } from "../../../libs/ui/components/base/button";
import { HamburgerMenu } from "../../../libs/ui/components/base/hamburger-menu";
import { PracticeQuestionsIcon } from "../../../libs/ui/components/icons/practice-questions-icon";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseHamburgerMenuStory: Story = () => {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(true);

  return (
    <StoryBlock title="Bottom sheet">
      <div className="md:[&>div]:block!">
        <Button size="medium" onClick={() => setOpen(true)}>
          Open sections
        </Button>
        <HamburgerMenu
          open={open}
          entries={[
            { type: "link", label: "Subjects", link: { to: "." } },
            {
              type: "link",
              label: "Practice questions",
              icon: PracticeQuestionsIcon,
              link: { to: "/" },
            },
            {
              type: "link",
              label: "Disabled link",
              link: { to: "/" },
              disabled: true,
            },
            { type: "divider" },
            {
              type: "checkbox",
              label: "Disabled checkbox",
              checked: false,
              onChange: () => {},
              disabled: true,
            },
            {
              type: "checkbox",
              label: "Show answers",
              checked,
              onChange: () => setChecked((value) => !value),
            },
          ]}
          onClose={() => setOpen(false)}
        />
      </div>
    </StoryBlock>
  );
};

BaseHamburgerMenuStory.title = "Hamburger menu";
BaseHamburgerMenuStory.about = "A bottom sheet of section links.";
BaseHamburgerMenuStory.group = "Base";
BaseHamburgerMenuStory.snippet = `<HamburgerMenu
  open={true}
  onClose={() => {}}
  entries={[
    {
      type: "link",
      label: "Practice questions",
      icon: PracticeQuestionsIcon,
      link: STORY_LINK,
      disabled: false,
    },
    { type: "divider" },
    {
      type: "checkbox",
      label: "Show answers",
      checked: true,
      onChange: () => {},
      disabled: false,
    },
  ]}
/>`;
