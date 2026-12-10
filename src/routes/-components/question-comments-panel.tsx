import { useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { QuestionBanks } from "../../libs/providers/question-bank-db";
import { getSupabaseCommunity } from "../../libs/providers/supabase-db-community";
import { commentReactionKeys } from "../../libs/schemas/comment-reaction";
import { questionBankNameSchema } from "../../libs/schemas/question-bank-raw/question-bank-name";
import { QuestionComments } from "../../libs/ui/components/base/question-comments";
import { useCurrentUser } from "../-hooks/use-current-user";
import { authMiddleware } from "../-server-functions/auth-middleware";
import type { FC } from "react";
import type { QuestionBankName } from "../../libs/schemas/question-bank-raw/question-bank-name";
import type { QuestionComment } from "../../libs/ui/components/base/question-comments";

const MAX_PENDING_COMMENTS = 10;

const questionSchema = z.object({
  questionBank: questionBankNameSchema,
  questionId: z.string().check(z.maxLength(32)),
});

const listComments = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(questionSchema)
  .handler(async ({ data, context }): Promise<QuestionComment[]> => {
    const rows = await getSupabaseCommunity().listQuestionComments(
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
      reactions: row.reactions,
      reaction: row.reaction,
    }));
    const threads = comments
      .filter((comment) => !comment.parentId)
      .toSorted((a, b) => b.createdAt - a.createdAt);
    return [...threads, ...comments.filter((comment) => comment.parentId)];
  });

const reactToComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.uuid(), reaction: z.enum(commentReactionKeys) }))
  .handler(async ({ data, context }) => {
    const user = context.user;
    if (!user) throw new Error("Log in to react.");
    const community = getSupabaseCommunity();
    const comment = await community.readComment(data.id);
    if (comment?.status !== "approved" || comment.body === "") {
      throw new Error("This comment can't be reacted to.");
    }
    return community.toggleReaction(data.id, user.id, data.reaction);
  });

const deleteComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data, context }) => {
    const user = context.user;
    if (!user) throw new Error("Log in to delete comments.");
    await getSupabaseCommunity().deleteComments({
      authorId: user.id,
      commentId: data.id,
    });
  });

const reviewComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({ id: z.uuid(), status: z.enum(["approved", "rejected"]) }),
  )
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") throw new Error("Admins only.");
    await getSupabaseCommunity().updateCommentStatus(data.id, data.status);
  });

const createComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      questionBank: questionBankNameSchema,
      questionId: z.string().check(z.maxLength(32)),
      parentId: z.nullable(z.uuid()),
      body: z.string().check(z.trim(), z.minLength(1), z.maxLength(2000)),
    }),
  )
  .handler(async ({ data, context }) => {
    const user = context.user;
    if (!user) throw new Error("Log in to comment.");
    const isAdmin = user.role === "admin";
    const community = getSupabaseCommunity();

    const bank = await QuestionBanks.get(data.questionBank);
    if (!bank.questionsMap.has(data.questionId)) {
      throw new Error("Question not found.");
    }

    // Threads are two levels deep, so a reply to a reply joins its thread.
    const parent = data.parentId
      ? await community.readComment(data.parentId)
      : null;
    if (data.parentId) {
      const isSameQuestion =
        parent?.questionBank === data.questionBank &&
        parent.questionId === data.questionId;
      if (!parent || !isSameQuestion || parent.status !== "approved") {
        throw new Error("This comment can't be replied to.");
      }
    }

    if (!isAdmin) {
      const pending = await community.countPendingComments(user.id);
      if (pending >= MAX_PENDING_COMMENTS) {
        throw new Error("Wait for your comments to be reviewed first.");
      }
    }

    return community.insertComment({
      questionBank: data.questionBank,
      questionId: data.questionId,
      parentId: parent ? (parent.parentId ?? parent.id) : null,
      authorId: user.id,
      body: data.body,
      status: isAdmin ? "approved" : "pending",
    });
  });

export const QuestionCommentsPanel: FC<{
  questionBank: QuestionBankName;
  questionId: string;
  obscured?: boolean;
  onReveal?: () => void;
}> = ({ questionBank, questionId, obscured, onReveal }) => {
  const navigate = useNavigate();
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
      onReview={async (commentId, status) => {
        try {
          setError(undefined);
          await reviewComment({ data: { id: commentId, status } });
        } catch {
          setError("Could not review the comment.");
        }
        setVersion((previous) => previous + 1);
      }}
    />
  );
};
