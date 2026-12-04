import { Button } from "../../../libs/ui/components/base/button";
import { Dialog } from "../../../libs/ui/components/base/dialog";
import { Modal } from "../../../libs/ui/components/base/modal";
import { useDisclose } from "../../../libs/ui/hooks/use-disclose";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseDialogStory: Story = () => {
  const modal = useDisclose();

  return (
    <StoryBlock title="In a modal">
      <div>
        <Button onClick={modal.open}>Open dialog</Button>
        <Modal open={modal.isOpen} onClose={modal.close}>
          <Dialog
            title="Dialog"
            footer={<Button onClick={modal.close}>Done</Button>}
            onClose={modal.close}
          >
            <p className="m-0 text-sm">
              Closed with Escape, a click outside, or its button.
            </p>
          </Dialog>
        </Modal>
      </div>
    </StoryBlock>
  );
};

BaseDialogStory.title = "Dialog";
BaseDialogStory.about =
  "A titled panel with a close button and optional footer.";
BaseDialogStory.group = "Base";
BaseDialogStory.snippet = `<Dialog
  title="Leave exam"
  size="md"
  footer={<Button variant="primary">Confirm</Button>}
  onClose={() => {}}
>
  Your answers are saved.
</Dialog>`;
