import { useState } from "react";
import { TextInput } from "../../../libs/ui/components/base/text-input";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

const TAGS = [
  { id: "has-annex", label: "with annexes" },
  {
    id: "has-variants",
    label: "with variants",
    className: "border-accent bg-accent-soft text-accent",
  },
];

export const BaseTextInputStory: Story = () => {
  const [tags, setTags] = useState(TAGS);

  return (
    <div className="grid max-w-sm gap-6">
      <StoryBlock title="With tags">
        <TextInput
          label="Filter questions"
          type="search"
          placeholder="Filter questions"
          tags={tags}
          onTagCrossClick={(id) => setTags(tags.filter((tag) => tag.id !== id))}
        />
      </StoryBlock>
      <StoryBlock title="Empty">
        <TextInput
          label="Filter questions"
          type="search"
          placeholder="Filter questions"
        />
      </StoryBlock>
      <StoryBlock title="Medium">
        <TextInput label="Email" size="medium" placeholder="Email" />
      </StoryBlock>
    </div>
  );
};

BaseTextInputStory.title = "Text input";
BaseTextInputStory.about = "A text field with optional tag pills inside.";
BaseTextInputStory.group = "Base";
BaseTextInputStory.snippet = `<TextInput
  label="Filter questions"
  type="search"
  placeholder="Filter questions"
  size="medium"
  defaultValue="fuel"
  tags={[{ id: "has-annex", label: "with annexes", className: "md:hidden" }]}
  onTagClick={(id) => {}}
  onTagCrossClick={(id) => {}}
  onChange={(event) => {}}
/>`;
