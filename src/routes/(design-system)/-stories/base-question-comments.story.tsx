import { useState } from "react";
import { QuestionComments } from "../../../libs/ui/components/base/question-comments";
import { StoryBlock } from "../-components/story-block";
import type { QuestionComment } from "../../../libs/ui/components/base/question-comments";
import type { Story } from "../../../libs/ui/types/story";

const NOW = Date.UTC(2026, 10, 5, 12);

const COMMENTS: QuestionComment[] = [
  {
    id: "1",
    parentId: null,
    username: "flyingfish",
    avatarUrl: null,
    isAdmin: false,
    isOwn: false,
    body: "Why is the answer not **3000 psi**? That is the bottle rating.",
    createdAt: Date.UTC(2026, 10, 2),
    pending: false,
    reactions: { "thumbs-up": 3, "this-tbh": 1 },
    reaction: null,
  },
  {
    id: "2",
    parentId: "1",
    username: "chiefpilot",
    avatarUrl: null,
    isAdmin: true,
    isOwn: false,
    body: "The chart gives the minimum for the first flight of the day, not the full bottle.",
    createdAt: Date.UTC(2026, 10, 3),
    pending: false,
    reactions: { "plus-one": 4, heart: 2, muscle: 1 },
    reaction: "plus-one",
  },
  {
    id: "3",
    parentId: "1",
    username: "you",
    avatarUrl: null,
    isAdmin: false,
    isOwn: true,
    body: "@chiefpilot got it, thanks!",
    createdAt: Date.UTC(2026, 10, 5, 11),
    pending: true,
    reactions: {},
    reaction: null,
  },
  {
    id: "4",
    parentId: null,
    username: null,
    avatarUrl: null,
    isAdmin: false,
    isOwn: false,
    body: "",
    createdAt: Date.UTC(2026, 10, 1),
    pending: false,
    reactions: {},
    reaction: null,
  },
  {
    id: "5",
    parentId: "4",
    username: "atpl_jess",
    avatarUrl: null,
    isAdmin: false,
    isOwn: false,
    body: "Check the QRH, section 2.",
    createdAt: Date.UTC(2026, 10, 1, 8),
    pending: false,
    reactions: { poop: 1, joy: 1 },
    reaction: null,
  },
  {
    id: "6",
    parentId: "4",
    username: "met_mike",
    avatarUrl: null,
    isAdmin: false,
    isOwn: false,
    body: "Thanks, that makes sense now.",
    createdAt: Date.UTC(2026, 10, 2, 9),
    pending: false,
    reactions: {},
    reaction: null,
  },
];

export const BaseQuestionCommentsStory: Story = () => {
  const [comments, setComments] = useState(COMMENTS);

  return (
    <>
      <StoryBlock title="Signed in">
        <div className="max-w-xl">
          <QuestionComments
            signedIn
            nowMs={NOW}
            comments={comments}
            onSignIn={() => undefined}
            onReact={(commentId, reaction) =>
              setComments((previous) =>
                previous.map((c) => {
                  if (c.id !== commentId) return c;
                  const next = c.reaction === reaction ? null : reaction;
                  const reactions = { ...c.reactions };
                  if (c.reaction) {
                    reactions[c.reaction] = (reactions[c.reaction] ?? 1) - 1;
                  }
                  if (next) reactions[next] = (reactions[next] ?? 0) + 1;
                  return { ...c, reaction: next, reactions };
                }),
              )
            }
            onDelete={(commentId) =>
              setComments((previous) =>
                previous.filter((c) => c.id !== commentId),
              )
            }
            onReview={() => undefined}
            onSubmit={async (body, parentId) => {
              setComments((previous) => [
                ...previous,
                {
                  id: String(previous.length + 1),
                  parentId,
                  username: "you",
                  avatarUrl: null,
                  isAdmin: false,
                  isOwn: true,
                  body,
                  createdAt: NOW,
                  pending: true,
                  reactions: {},
                  reaction: null,
                },
              ]);
              return true;
            }}
          />
        </div>
      </StoryBlock>
      <StoryBlock title="Moderator">
        <div className="max-w-xl">
          <QuestionComments
            signedIn
            canModerate
            nowMs={NOW}
            comments={COMMENTS.slice(0, 3).map((comment) => ({
              ...comment,
              awaitingReply: comment.id === "1",
            }))}
            onSignIn={() => undefined}
            onReact={() => undefined}
            onDelete={() => undefined}
            onReview={() => undefined}
            onSubmit={async () => false}
          />
        </div>
      </StoryBlock>
      <StoryBlock title="Signed out">
        <div className="max-w-xl">
          <QuestionComments
            signedIn={false}
            nowMs={NOW}
            comments={COMMENTS.slice(0, 2)}
            onSignIn={() => undefined}
            onReact={() => undefined}
            onDelete={() => undefined}
            onReview={() => undefined}
            onSubmit={async () => false}
          />
        </div>
      </StoryBlock>
      <StoryBlock title="Obscured until answered">
        <div className="max-w-xl">
          <QuestionComments
            obscured
            signedIn={false}
            nowMs={NOW}
            comments={COMMENTS.slice(0, 2)}
            onReveal={() => undefined}
            onSignIn={() => undefined}
            onReact={() => undefined}
            onDelete={() => undefined}
            onReview={() => undefined}
            onSubmit={async () => false}
          />
        </div>
      </StoryBlock>
      <StoryBlock title="Empty">
        <div className="max-w-xl">
          <QuestionComments
            signedIn={false}
            comments={[]}
            onSignIn={() => undefined}
            onReact={() => undefined}
            onDelete={() => undefined}
            onReview={() => undefined}
            onSubmit={async () => false}
          />
        </div>
      </StoryBlock>
    </>
  );
};

BaseQuestionCommentsStory.title = "Question comments";
BaseQuestionCommentsStory.about =
  "Two-level comment threads under a question, with flow lines, emoji reactions and a markdown composer.";
BaseQuestionCommentsStory.group = "Base";
BaseQuestionCommentsStory.snippet = `<QuestionComments
  comments={[]}
  signedIn={true}
  canModerate={false}
  loading={false}
  error="Could not load comments."
  obscured={false}
  nowMs={Date.now()}
  focusedId="1"
  replyToId="1"
  onReveal={() => {}}
  onSignIn={() => {}}
  onSubmit={async (body, parentId) => true}
  onReact={(commentId, reaction) => {}}
  onDelete={(commentId) => {}}
  onReview={(commentId, review) => {}}
/>`;
