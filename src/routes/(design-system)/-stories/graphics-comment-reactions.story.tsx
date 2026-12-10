import { commentReactionKeys } from "../../../libs/schemas/comment-reaction";
import { cn } from "../../../libs/ui/utils/cn";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const GraphicsCommentReactionsStory: Story = () => (
  <StoryBlock title="Reaction library">
    <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
      {commentReactionKeys.map((key) => (
        <div
          key={key}
          className={cn(
            "flex flex-col items-center gap-3 rounded-xl border",
            "border-rule px-2 py-4",
          )}
        >
          <img
            src={`/images/reactions/${key}.svg`}
            alt=""
            className="size-4.5"
          />
          <span className="text-center text-xs break-all text-muted">
            {key}
          </span>
        </div>
      ))}
    </div>
  </StoryBlock>
);

GraphicsCommentReactionsStory.title = "SVG Comment Reactions";
GraphicsCommentReactionsStory.about =
  "Comment reactions at their in-thread 18 × 18 px size.";
GraphicsCommentReactionsStory.group = "SVG";
