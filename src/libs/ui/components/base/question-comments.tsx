import { useEffect, useRef, useState } from "react";
import { formatEpochAsTimeAgo } from "../../../base/format-values";
import { commentReactionKeys } from "../../../schemas/comment-reaction";
import {
  rejectionReasonKeys,
  rejectionReasonLabels,
} from "../../../schemas/rejection-reason";
import { cn } from "../../utils/cn";
import { CollapseIcon } from "../icons/collapse-icon";
import { CommentIcon } from "../icons/comment-icon";
import { ExpandIcon } from "../icons/expand-icon";
import { SmileIcon } from "../icons/smile-icon";
import { TrashIcon } from "../icons/trash-icon";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Markdown } from "./markdown";
import type { FC, FormEvent, ReactElement, ReactNode } from "react";
import type { CommentReaction } from "../../../schemas/comment-reaction";
import type { RejectionReason } from "../../../schemas/rejection-reason";

export type QuestionComment = {
  id: string;
  parentId: string | null;
  username: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
  isOwn: boolean;
  body: string;
  createdAt: number;
  pending: boolean;
  awaitingReply?: boolean;
  reactions: Partial<Record<CommentReaction, number>>;
  reaction: CommentReaction | null;
};

type CommentReview =
  | { status: "approved" }
  | { status: "completed" }
  | { status: "rejected"; reason: RejectionReason };

const ACTION_CLASS = cn(
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border-0",
  "bg-transparent px-2 text-xs font-semibold",
  "not-disabled:hover:bg-accent-soft not-disabled:hover:text-ink",
  "disabled:cursor-default disabled:opacity-60",
);

const CHIP_CLASS = cn(
  "inline-flex h-7 min-w-9 cursor-pointer items-center justify-center gap-1.5",
  "rounded-lg border px-2 text-sm hover:border-accent",
);

const IDLE_CHIP_CLASS = "border-rule bg-paper text-muted";
const ACTIVE_CHIP_CLASS = "border-accent bg-accent/15 text-accent";

const REACTIONS: Record<CommentReaction, { label: string; glyph: ReactNode }> =
  {
    "thumbs-up": { label: "Thumbs up", glyph: "👍" },
    "thumbs-down": { label: "Thumbs down", glyph: "👎" },
    "this-tbh": {
      label: "This tbh",
      glyph: (
        <span className="text-center text-[9px] leading-2.25 font-black text-danger">
          this
          <br />
          tbh
        </span>
      ),
    },
    "plus-one": {
      label: "+1",
      glyph: (
        <span className="rounded-sm bg-danger px-0.5 text-[11px] leading-4 font-black text-white">
          +1
        </span>
      ),
    },
    heart: { label: "Heart", glyph: "❤️" },
    muscle: { label: "Strong", glyph: "💪" },
    joy: { label: "Funny", glyph: "😂" },
    thinking: { label: "Thinking", glyph: "🤔" },
    plane: { label: "Cleared for takeoff", glyph: "✈️" },
    poop: { label: "Poop", glyph: "💩" },
    "ok-hand": { label: "OK", glyph: "👌" },
    skull: { label: "Skull", glyph: "💀" },
    kekw: {
      label: "KEKW",
      glyph: <span className="text-[10px] leading-4 font-black">KEKW</span>,
    },
  };

const LINE_CLASS = "border-rule-strong";

const CommentBody: FC<{ body: string }> = ({ body }) => (
  <Markdown
    className={cn(
      "text-sm leading-5.5 text-ink",
      "[&_a[href^='#@']]:font-semibold [&_a[href^='#@']]:no-underline",
    )}
  >
    {body.replace(/(^|[^\w`[])@([a-zA-Z0-9_]{3,20})/g, "$1[@$2](#@$2)")}
  </Markdown>
);

const CommentComposer: FC<{
  initialBody?: string;
  placeholder: string;
  moderated: boolean;
  autoFocus?: boolean;
  onSubmit: (body: string) => Promise<boolean>;
  onCancel?: () => void;
}> = ({
  initialBody = "",
  placeholder,
  moderated,
  autoFocus,
  onSubmit,
  onCancel,
}) => {
  const [body, setBody] = useState(initialBody);
  const [expanded, setExpanded] = useState(!!autoFocus);
  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isEmpty = body.trim() === "" || body.trim() === initialBody.trim();

  const cancel = (): void => {
    setBody(initialBody);
    setPreviewing(false);
    setExpanded(false);
    onCancel?.();
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (isEmpty || submitting) return;
    if (!previewing) {
      setPreviewing(true);
      return;
    }
    setSubmitting(true);
    const saved = await onSubmit(body.trim());
    setSubmitting(false);
    if (!saved) return;
    setBody("");
    setPreviewing(false);
    setExpanded(false);
  };

  return (
    <form
      className={cn(
        "flex flex-col border border-rule-strong bg-paper transition-colors",
        "focus-within:border-accent",
        expanded ? "gap-2 rounded-2xl p-2" : "rounded-3xl px-2",
      )}
      onSubmit={submit}
    >
      {previewing ? (
        <div className="flex flex-col gap-3 px-1.5 pt-1">
          <CommentBody body={body.trim()} />
          {moderated && (
            <p
              className={cn(
                "m-0 rounded-lg bg-accent-soft px-3 py-2 text-xs leading-5",
                "text-ink",
              )}
            >
              A moderator reviews every comment before others can see it. You
              will see yours right away, marked as awaiting review.
            </p>
          )}
        </div>
      ) : (
        <textarea
          aria-label={placeholder}
          placeholder={placeholder}
          value={body}
          maxLength={2000}
          rows={expanded ? 3 : 1}
          // biome-ignore lint/a11y/noAutofocus: opened by the reply button.
          autoFocus={autoFocus}
          className={cn(
            "w-full resize-none border-0 bg-transparent px-1.5 text-sm",
            "text-ink outline-none placeholder:text-muted/70",
            expanded ? "min-h-16 py-1" : "py-2.5",
          )}
          onChange={(event) => setBody(event.target.value)}
          onFocus={(event) => {
            setExpanded(true);
            const end = event.target.value.length;
            event.target.setSelectionRange(end, end);
          }}
        />
      )}
      {expanded && (
        <div className="flex items-center gap-2">
          <span className="pl-1.5 text-[11px] text-muted">
            {previewing ? "Preview" : "Markdown supported"}
          </span>
          <Button
            className="ml-auto rounded-full border-transparent"
            onClick={previewing ? () => setPreviewing(false) : cancel}
          >
            {previewing ? "Edit" : "Cancel"}
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="rounded-full"
            disabled={isEmpty || submitting}
          >
            {!previewing && "Preview"}
            {previewing && (moderated ? "Submit for review" : "Post")}
          </Button>
        </div>
      )}
    </form>
  );
};

const CommentReactions: FC<{
  comment: QuestionComment;
  signedIn: boolean;
  picking: boolean;
  onPickingChange: (picking: boolean) => void;
  onSignIn: () => void;
  onReact: (commentId: string, reaction: CommentReaction) => void;
}> = ({ comment, signedIn, picking, onPickingChange, onSignIn, onReact }) => {
  const used = commentReactionKeys.filter(
    (key) => (comment.reactions[key] ?? 0) > 0,
  );

  const react = (reaction: CommentReaction): void => {
    onPickingChange(false);
    if (!signedIn) {
      onSignIn();
      return;
    }
    onReact(comment.id, reaction);
  };

  return (
    <div className="flex flex-col items-start gap-1">
      {used.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {used.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={`${REACTIONS[key].label}: ${comment.reactions[key]}`}
              aria-pressed={comment.reaction === key}
              title={REACTIONS[key].label}
              className={cn(
                CHIP_CLASS,
                comment.reaction === key ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS,
              )}
              onClick={() => react(key)}
            >
              {REACTIONS[key].glyph}
              <span className="text-xs font-semibold">
                {comment.reactions[key]}
              </span>
            </button>
          ))}
          <button
            type="button"
            aria-label="Add reaction"
            aria-expanded={picking}
            title="Add reaction"
            className={cn(
              CHIP_CLASS,
              picking ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS,
            )}
            onClick={() => (signedIn ? onPickingChange(!picking) : onSignIn())}
          >
            <SmileIcon />
          </button>
        </div>
      )}
      {picking && (
        <div className="flex flex-wrap gap-1 rounded-xl border border-rule bg-canvas p-1">
          {commentReactionKeys.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={REACTIONS[key].label}
              aria-pressed={comment.reaction === key}
              title={REACTIONS[key].label}
              className={cn(
                CHIP_CLASS,
                comment.reaction === key ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS,
              )}
              onClick={() => react(key)}
            >
              {REACTIONS[key].glyph}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const CommentItem: FC<{
  comment: QuestionComment;
  nowMs: number;
  signedIn: boolean;
  canModerate: boolean;
  focused?: boolean;
  collapsed?: boolean;
  replyCount?: number;
  onToggleCollapse?: () => void;
  onReply?: () => void;
  onSignIn: () => void;
  onReact: (commentId: string, reaction: CommentReaction) => void;
  onDelete: (commentId: string) => void;
  onReview: (commentId: string, review: CommentReview) => void;
  children?: ReactNode;
}> = ({
  comment,
  nowMs,
  signedIn,
  canModerate,
  focused,
  collapsed,
  replyCount = 0,
  onToggleCollapse,
  onReply,
  onSignIn,
  onReact,
  onDelete,
  onReview,
  children,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [picking, setPicking] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const isDeleted = comment.body === "";
  const replies = `${replyCount} ${replyCount === 1 ? "reply" : "replies"}`;
  const canReact = !comment.pending && !isDeleted;
  const hasReactions = Object.values(comment.reactions).some((n) => n > 0);

  return (
    <article
      data-comment-id={comment.id}
      className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2"
    >
      <Avatar username={comment.username} src={comment.avatarUrl} />
      <header className="flex min-h-7 flex-wrap items-center gap-x-1.5 text-xs">
        <span
          className={cn(
            "text-[13px] font-semibold",
            comment.username ? "text-ink" : "text-muted italic",
          )}
        >
          {comment.username ?? "[deleted]"}
        </span>
        {comment.isAdmin && (
          <span
            className={cn(
              "rounded-full bg-accent/15 px-1.5 py-px text-[10px] font-semibold",
              "text-accent uppercase",
            )}
          >
            Admin
          </span>
        )}
        <span className="text-muted">
          · {formatEpochAsTimeAgo(comment.createdAt, nowMs)}
        </span>
        {comment.pending && (
          <span
            className={cn(
              "rounded-full border border-warning px-1.5 text-[10px]",
              "text-warning",
            )}
          >
            Awaiting review
          </span>
        )}
      </header>
      {collapsed && (
        <button
          type="button"
          className={cn(
            ACTION_CLASS,
            "col-start-2 -ml-2 justify-self-start text-muted",
          )}
          onClick={onToggleCollapse}
        >
          <ExpandIcon />
          Show {replies}
        </button>
      )}
      {!collapsed && (
        <>
          {children && (
            <div
              className={cn(
                "col-start-1 row-span-2 row-start-2 ml-3.5 w-0 border-l",
                LINE_CLASS,
              )}
            />
          )}
          <div
            className={cn(
              "col-start-2 row-start-2 pt-0.5",
              focused && "rounded-lg bg-accent-soft px-2 py-1",
            )}
          >
            {isDeleted ? (
              <p className="m-0 text-sm text-muted italic">[deleted]</p>
            ) : (
              <CommentBody body={comment.body} />
            )}
          </div>
          <div className="col-start-2 row-start-3 flex flex-col gap-1 pt-2">
            {canReact && (hasReactions || picking) && (
              <CommentReactions
                comment={comment}
                signedIn={signedIn}
                picking={picking}
                onPickingChange={setPicking}
                onSignIn={onSignIn}
                onReact={onReact}
              />
            )}
            <div className="-ml-2 flex flex-wrap items-center">
              {onToggleCollapse && replyCount > 0 && (
                <button
                  type="button"
                  className={cn(ACTION_CLASS, "text-muted")}
                  onClick={onToggleCollapse}
                >
                  <CollapseIcon />
                  Collapse
                </button>
              )}
              {onReply && !comment.pending && !isDeleted && (
                <button
                  type="button"
                  className={cn(ACTION_CLASS, "text-muted")}
                  onClick={onReply}
                >
                  <CommentIcon />
                  Reply
                </button>
              )}
              {canReact && !hasReactions && (
                <button
                  type="button"
                  aria-expanded={picking}
                  className={cn(ACTION_CLASS, "text-muted")}
                  onClick={() => (signedIn ? setPicking(!picking) : onSignIn())}
                >
                  <SmileIcon />
                  React
                </button>
              )}
              {comment.isOwn && !isDeleted && (
                <button
                  type="button"
                  className={cn(
                    ACTION_CLASS,
                    confirmingDelete ? "text-danger" : "text-muted",
                  )}
                  onBlur={() => setConfirmingDelete(false)}
                  onClick={() => {
                    if (confirmingDelete) onDelete(comment.id);
                    setConfirmingDelete(!confirmingDelete);
                  }}
                >
                  <TrashIcon />
                  {confirmingDelete ? "Confirm delete" : "Delete"}
                </button>
              )}
              {canModerate && comment.pending && (
                <>
                  <button
                    type="button"
                    className={cn(ACTION_CLASS, "text-success")}
                    onClick={() => onReview(comment.id, { status: "approved" })}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className={cn(ACTION_CLASS, "text-danger")}
                    aria-expanded={rejecting}
                    onClick={() => setRejecting(!rejecting)}
                  >
                    Reject
                  </button>
                </>
              )}
              {canModerate && comment.awaitingReply && !isDeleted && (
                <button
                  type="button"
                  className={cn(ACTION_CLASS, "text-muted")}
                  onClick={() => onReview(comment.id, { status: "completed" })}
                >
                  No reply needed
                </button>
              )}
            </div>
            {canModerate && comment.pending && rejecting && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-xs text-muted">Reason</span>
                {rejectionReasonKeys.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    className={cn(CHIP_CLASS, IDLE_CHIP_CLASS, "text-xs")}
                    onClick={() =>
                      onReview(comment.id, { status: "rejected", reason })
                    }
                  >
                    {rejectionReasonLabels[reason]}
                  </button>
                ))}
              </div>
            )}
          </div>
          {children && (
            <div className="col-start-2 row-start-4 flex flex-col">
              {children}
            </div>
          )}
        </>
      )}
    </article>
  );
};

const ReplyBranch: FC<{ last: boolean; children: ReactNode }> = ({
  last,
  children,
}) => (
  <div className="relative pt-2">
    {!last && (
      <div
        className={cn("absolute inset-y-0 -left-5.5 border-l", LINE_CLASS)}
      />
    )}
    <div
      className={cn(
        "absolute top-0 -left-5.5 h-5.5 w-5 rounded-bl-xl border-b border-l",
        LINE_CLASS,
      )}
    />
    {children}
  </div>
);

// Threads are two levels deep: replying to a reply answers the top-level
// comment and mentions the reply's author.
export const QuestionComments: FC<{
  comments: QuestionComment[];
  signedIn: boolean;
  canModerate?: boolean;
  loading?: boolean;
  error?: string;
  obscured?: boolean;
  nowMs?: number;
  focusedId?: string;
  replyToId?: string;
  onReveal?: () => void;
  onSignIn: () => void;
  onSubmit: (body: string, parentId: string | null) => Promise<boolean>;
  onReact: (commentId: string, reaction: CommentReaction) => void;
  onDelete: (commentId: string) => void;
  onReview: (commentId: string, review: CommentReview) => void;
}> = ({
  comments,
  signedIn,
  canModerate = false,
  loading,
  error,
  obscured,
  nowMs = Date.now(),
  focusedId,
  replyToId,
  onReveal,
  onSignIn,
  onSubmit,
  onReact,
  onDelete,
  onReview,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [replyTo, setReplyTo] = useState<{
    threadId: string;
    commentId: string;
    mention: string;
  }>();
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  const threads = comments.filter((comment) => !comment.parentId);
  const target = comments.find((comment) => comment.id === replyToId);
  const targetThreadId = target && (target.parentId ?? target.id);
  const isFocusedLoaded = comments.some((comment) => comment.id === focusedId);
  const targetMention =
    target?.parentId && target.username ? `@${target.username} ` : "";

  const reply = (
    threadId: string,
    commentId: string,
    username?: string | null,
  ): void => {
    if (!signedIn) {
      onSignIn();
      return;
    }
    const mention = username ? `@${username} ` : "";
    setReplyTo({ threadId, commentId, mention });
  };

  const toggleCollapse = (commentId: string): void => {
    setCollapsedIds(
      collapsedIds.includes(commentId)
        ? collapsedIds.filter((id) => id !== commentId)
        : [...collapsedIds, commentId],
    );
  };

  useEffect(() => {
    if (!signedIn || !replyToId || !targetThreadId) return;
    const timeout = setTimeout(() => {
      setReplyTo({
        threadId: targetThreadId,
        commentId: replyToId,
        mention: targetMention,
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [signedIn, replyToId, targetThreadId, targetMention]);

  useEffect(() => {
    if (!focusedId || !isFocusedLoaded) return;
    const timeout = setTimeout(() => {
      sectionRef.current
        ?.querySelector(`[data-comment-id="${focusedId}"]`)
        ?.scrollIntoView({ block: "start" });
    }, 300);
    return () => clearTimeout(timeout);
  }, [focusedId, isFocusedLoaded]);

  return (
    // Keys that operate a focused control must not reach the page shortcuts.
    <section
      ref={sectionRef}
      aria-label="Comments"
      className="relative"
      onKeyDown={(event) => {
        if (["Tab", "Enter", " "].includes(event.key)) event.stopPropagation();
      }}
    >
      <div
        inert={obscured}
        aria-hidden={obscured}
        className={cn(
          "flex flex-col gap-5 transition-[filter] duration-200",
          obscured && "pointer-events-none blur-sm select-none",
        )}
      >
        {signedIn ? (
          <CommentComposer
            placeholder="Join the conversation"
            moderated={!canModerate}
            onSubmit={(body) => onSubmit(body, null)}
          />
        ) : (
          <button
            type="button"
            className={cn(
              "cursor-pointer rounded-3xl border border-rule-strong bg-paper",
              "px-3.5 py-2.5 text-left text-sm text-muted/70",
              "hover:border-accent",
            )}
            onClick={onSignIn}
          >
            Log in to join the conversation
          </button>
        )}
        {error && <p className="m-0 text-sm text-danger">{error}</p>}
        {loading && threads.length === 0 && (
          <p className="m-0 text-sm text-muted">Loading comments…</p>
        )}
        {!loading && threads.length === 0 && (
          <p className="m-0 text-sm text-muted">
            No comments yet. Ask a question or share a tip.
          </p>
        )}
        {threads.map((thread) => {
          const replies = comments.filter(
            (comment) => comment.parentId === thread.id,
          );
          const branches: ReactElement[] = [
            ...replies.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                nowMs={nowMs}
                signedIn={signedIn}
                canModerate={canModerate}
                focused={comment.id === focusedId}
                onReply={() => reply(thread.id, comment.id, comment.username)}
                onSignIn={onSignIn}
                onReact={onReact}
                onDelete={onDelete}
                onReview={onReview}
              />
            )),
            ...(replyTo?.threadId === thread.id
              ? [
                  <CommentComposer
                    key={`composer-${replyTo.mention}`}
                    autoFocus
                    initialBody={replyTo.mention}
                    placeholder={`Reply to ${thread.username ?? "comment"}`}
                    moderated={!canModerate}
                    onCancel={() => setReplyTo(undefined)}
                    onSubmit={async (body) => {
                      const saved = await onSubmit(body, replyTo.commentId);
                      if (saved) setReplyTo(undefined);
                      return saved;
                    }}
                  />,
                ]
              : []),
          ];
          return (
            <CommentItem
              key={thread.id}
              comment={thread}
              nowMs={nowMs}
              signedIn={signedIn}
              canModerate={canModerate}
              focused={thread.id === focusedId}
              collapsed={collapsedIds.includes(thread.id)}
              replyCount={replies.length}
              onToggleCollapse={() => toggleCollapse(thread.id)}
              onReply={() => reply(thread.id, thread.id)}
              onSignIn={onSignIn}
              onReact={onReact}
              onDelete={onDelete}
              onReview={onReview}
            >
              {branches.length > 0 &&
                branches.map((branch, index) => (
                  <ReplyBranch
                    key={branch.key}
                    last={index === branches.length - 1}
                  >
                    {branch}
                  </ReplyBranch>
                ))}
            </CommentItem>
          );
        })}
      </div>
      {obscured && (
        <div className="absolute inset-0 grid place-items-start justify-center pt-12">
          <Button size="small" onClick={onReveal}>
            Reveal comments
          </Button>
        </div>
      )}
    </section>
  );
};
