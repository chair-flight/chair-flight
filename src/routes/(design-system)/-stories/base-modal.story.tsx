import { Button } from "../../../libs/ui/components/base/button";
import { Modal } from "../../../libs/ui/components/base/modal";
import { useDisclose } from "../../../libs/ui/hooks/use-disclose";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseModalStory: Story = () => {
  const modal = useDisclose();

  return (
    <StoryBlock title="Open and close">
      <div>
        <Button onClick={modal.open}>Open modal</Button>
        <Modal open={modal.isOpen} onClose={modal.close}>
          <div className="p-6 text-sm">
            Closed with Escape or a click outside.
          </div>
        </Modal>
      </div>
    </StoryBlock>
  );
};

BaseModalStory.title = "Modal";
BaseModalStory.about = "A dimmed overlay that shows whatever it wraps.";
BaseModalStory.group = "Base";
BaseModalStory.snippet = `<Modal open={true} onClose={() => {}} className="p-4">
  <Dialog title="Title" onClose={() => {}}>
    Body
  </Dialog>
</Modal>`;
