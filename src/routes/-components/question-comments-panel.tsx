import { useNavigate, useSearch } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { getComment } from "../../libs/data/comments/get-comment";
import { toggleReaction } from "../../libs/data/comments/toggle-reaction";
import { updateCommentStatus } from "../../libs/data/comments/update-comment-status";
import { getQuestionComments } from "../../libs/data/questions/get-question-comments";
import { insertQuestionComment } from "../../libs/data/questions/insert-question-comment";
import { countUserPendingComments } from "../../libs/data/user-profile/count-user-pending-comments";
import { deleteUserComments } from "../../libs/data/user-profile/delete-user-comments";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { commentReactionKeys } from "../../libs/schemas/comment-reaction";
import { questionBankNameSchema } from "../../libs/schemas/question-bank-raw/question-bank-name";
import { rejectionReasonKeys } from "../../libs/schemas/rejection-reason";
import { QuestionComments } from "../../libs/ui/components/base/question-comments";
import { useCurrentUser } from "../-hooks/use-current-user";
import { adminMiddleware } from "../-server-functions/admin-middleware";
import { authMiddleware } from "../-server-functions/auth-middleware";
import { signedInMiddleware } from "../-server-functions/signed-in-middleware";
import type { FC } from "react";
import type { QuestionBankName } from "../../libs/schemas/question-bank-raw/question-bank-name";
import type { QuestionComment } from "../../libs/ui/components/base/question-comments";

const MAX_PENDING_COMMENTS = 10;

const questionSchema = z.object({
  questionBank: questionBankNameSchema,
  questionId: z.string().check(z.maxLength(32)),
});

const reviewSchema = z.discriminatedUnion("status", [
  z.object({ id: z.uuid(), status: z.literal("approved") }),
  z.object({ id: z.uuid(), status: z.literal("completed") }),
  z.object({
    id: z.uuid(),
    status: z.literal("rejected"),
    reason: z.enum(rejectionReasonKeys),
  }),
]);

const listComments = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(questionSchema)
  .handler(async ({ data, context }): Promise<QuestionComment[]> => {
    const rows = await getQuestionComments(
      data.questionBank,
      data.questionId,
      context.user,
    );
    const comments = rows.map((row) => ({
      id: row.id,
      parentId: row.parentId,
      username: row.username,
      avatarUrl: row.avatarUrl,
      isAdmin: row.role === "admin",
      isOwn: !!row.authorId && row.authorId === context.user?.id,
      body: row.body,
      createdAt: row.createdAt.getTime(),
      pending: row.status === "pending",
      awaitingReply:
        context.user?.role === "admin" && row.status === "approved",
      reactions: row.reactions,
      reaction: row.reaction,
    }));
    const threads = comments
      .filter((comment) => !comment.parentId)
      .toSorted((a, b) => b.createdAt - a.createdAt);
    return [...threads, ...comments.filter((comment) => comment.parentId)];
  });

const reactToComment = createServerFn({ method: "POST" })
  .middleware([signedInMiddleware])
  .validator(z.object({ id: z.uuid(), reaction: z.enum(commentReactionKeys) }))
  .handler(async ({ data, context }) => {
    const { user } = context;
    const comment = await getComment(data.id);
    const isPublished =
      comment?.status === "approved" || comment?.status === "completed";
    if (!isPublished || comment.body === "") {
      throw new Error("This comment can't be reacted to.");
    }
    return toggleReaction(data.id, user.id, data.reaction);
  });

const deleteComment = createServerFn({ method: "POST" })
  .middleware([signedInMiddleware])
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data, context }) => {
    const { user } = context;
    await deleteUserComments({
      authorId: user.id,
      commentId: data.id,
    });
  });

const reviewComment = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(reviewSchema)
  .handler(async ({ data }) => {
    const reason = data.status === "rejected" ? data.reason : null;
    await updateCommentStatus(data.id, data.status, reason);
  });

const createComment = createServerFn({ method: "POST" })
  .middleware([signedInMiddleware])
  .validator(
    z.object({
      questionBank: questionBankNameSchema,
      questionId: z.string().check(z.maxLength(32)),
      parentId: z.nullable(z.uuid()),
      body: z.string().check(z.trim(), z.minLength(1), z.maxLength(2000)),
    }),
  )
  .handler(async ({ data, context }) => {
    const { user } = context;
    const isAdmin = user.role === "admin";

    const bank = await QuestionBanks.get(data.questionBank);
    if (!bank.questionsMap.has(data.questionId)) {
      throw new Error("Question not found.");
    }

    // Threads are two levels deep, so a reply to a reply joins its thread.
    const parent = data.parentId ? await getComment(data.parentId) : null;
    if (data.parentId) {
      const isSameQuestion =
        parent?.questionBank === data.questionBank &&
        parent.questionId === data.questionId;
      const isRepliable =
        parent?.status === "approved" || parent?.status === "completed";
      if (!parent || !isSameQuestion || !isRepliable) {
        throw new Error("This comment can't be replied to.");
      }
    }

    if (!isAdmin) {
      const pending = await countUserPendingComments(user.id);
      if (pending >= MAX_PENDING_COMMENTS) {
        throw new Error("Wait for your comments to be reviewed first.");
      }
    }

    return insertQuestionComment({
      questionBank: data.questionBank,
      questionId: data.questionId,
      parentId: parent ? (parent.parentId ?? parent.id) : null,
      authorId: user.id,
      body: data.body,
      status: isAdmin ? "completed" : "pending",
      completesId: isAdmin && parent ? parent.id : null,
    });
  });

export const QuestionCommentsPanel: FC<{
  questionBank: QuestionBankName;
  questionId: string;
  obscured?: boolean;
  onReveal?: () => void;
}> = ({ questionBank, questionId, obscured, onReveal }) => {
  const navigate = useNavigate();
  const { comment, replyTo } = useSearch({ strict: false });
  const { user, ready } = useCurrentUser();
  const [comments, setComments] = useState<QuestionComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [version, setVersion] = useState(0);
  const userId = user?.id;

  // biome-ignore lint/correctness/useExhaustiveDependencies: refetch on sign-in and after posting.
  useEffect(() => {
    if (!ready) return;
    const request = { cancelled: false };
    setLoading(true);
    listComments({ data: { questionBank, questionId } })
      .then((loaded) => {
        if (!request.cancelled) setComments(loaded);
      })
      .catch(() => {
        if (!request.cancelled) setError("Could not load comments.");
      })
      .finally(() => {
        if (!request.cancelled) setLoading(false);
      });
    return () => {
      request.cancelled = true;
    };
  }, [questionBank, questionId, ready, userId, version]);

  return (
    <QuestionComments
      comments={comments}
      focusedId={comment ?? replyTo}
      replyToId={replyTo}
      signedIn={!!user}
      canModerate={user?.role === "admin"}
      loading={loading}
      error={error}
      obscured={obscured}
      onReveal={onReveal}
      onSignIn={() => {
        const redirect = `${window.location.pathname}${window.location.search}`;
        navigate({ to: "/login", search: { redirect } });
      }}
      onSubmit={async (body, parentId) => {
        try {
          setError(undefined);
          await createComment({
            data: { questionBank, questionId, parentId, body },
          });
          setVersion((previous) => previous + 1);
          return true;
        } catch (caught) {
          setError(
            caught instanceof Error ? caught.message : "Could not comment.",
          );
          return false;
        }
      }}
      onReact={async (commentId, reaction) => {
        setError(undefined);
        setComments((previous) =>
          previous.map((comment) => {
            if (comment.id !== commentId) return comment;
            const next = comment.reaction === reaction ? null : reaction;
            const reactions = { ...comment.reactions };
            if (comment.reaction) {
              const total = reactions[comment.reaction] ?? 1;
              reactions[comment.reaction] = total - 1;
            }
            if (next) reactions[next] = (reactions[next] ?? 0) + 1;
            return { ...comment, reaction: next, reactions };
          }),
        );
        try {
          await reactToComment({ data: { id: commentId, reaction } });
        } catch {
          setError("Could not save your reaction.");
          setVersion((previous) => previous + 1);
        }
      }}
      onDelete={async (commentId) => {
        try {
          setError(undefined);
          await deleteComment({ data: { id: commentId } });
        } catch {
          setError("Could not delete the comment.");
        }
        setVersion((previous) => previous + 1);
      }}
      onReview={async (commentId, review) => {
        try {
          setError(undefined);
          await reviewComment({ data: { id: commentId, ...review } });
        } catch {
          setError("Could not review the comment.");
        }
        setVersion((previous) => previous + 1);
      }}
    />
  );
};
