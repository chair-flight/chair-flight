import { Kbd } from "../../../libs/ui/components/base/kbd";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseKbdStory: Story = () => (
  <StoryBlock title="Keyboard keys">
    <div className="flex items-center gap-1">
      <Kbd>↑</Kbd>
      <Kbd>↓</Kbd>
      <span className="mr-3 text-xs text-muted">Navigate</span>
      <Kbd>↵</Kbd>
      <span className="mr-3 text-xs text-muted">Open</span>
      <Kbd>esc</Kbd>
      <span className="text-xs text-muted">Close</span>
    </div>
    <div className="flex items-center gap-1">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </div>
  </StoryBlock>
);

BaseKbdStory.title = "Keyboard key";
BaseKbdStory.about = "A key displayed in a keyboard shortcut.";
BaseKbdStory.group = "Base";
BaseKbdStory.snippet = `<Kbd>Esc</Kbd>`;
