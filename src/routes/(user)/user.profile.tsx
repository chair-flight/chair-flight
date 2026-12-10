import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { formatEpochAsDate } from "../../libs/base/format-values";
import { getSupabaseCommunity } from "../../libs/providers/supabase-db-community";
import { Avatar } from "../../libs/ui/components/base/avatar";
import { Button } from "../../libs/ui/components/base/button";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { TrashIcon } from "../../libs/ui/components/icons/trash-icon";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import { authMiddleware } from "../-server-functions/auth-middleware";
import type { FC } from "react";

const STATUS_LABELS = {
  approved: "Published",
  pending: "Awaiting review",
  rejected: "Rejected",
} as const;

const getProfilePageData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.user) throw new Error("Log in to see your profile.");
    const comments = await getSupabaseCommunity().listAuthorComments(
      context.user.id,
    );
    return comments.map((comment) => ({
      id: comment.id,
      questionBank: comment.questionBank,
      questionId: comment.questionId,
      isReply: !!comment.parentId,
      body: comment.body,
      status: comment.status,
      createdAt: comment.createdAt.getTime(),
    }));
  });

const deleteMyComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data, context }) => {
    if (!context.user) throw new Error("Log in to delete comments.");
    await getSupabaseCommunity().deleteComments({
      authorId: context.user.id,
      commentId: data.id,
    });
  });

type ProfileComment = Awaited<ReturnType<typeof getProfilePageData>>[number];

const UserProfilePage: FC = () => {
  const { user, ready } = useCurrentUser();
  const [comments, setComments] = useState<ProfileComment[]>();
  const [confirmingId, setConfirmingId] = useState<string>();
  const [error, setError] = useState<string>();
  const userId = user?.id;
  const published = comments?.filter((c) => c.status === "approved").length;
  const pending = comments?.filter((c) => c.status === "pending").length;

  const deleteComment = async (commentId: string): Promise<void> => {
    setError(undefined);
    try {
      await deleteMyComment({ data: { id: commentId } });
      setComments((previous) => previous?.filter((c) => c.id !== commentId));
    } catch {
      setError("Could not delete the comment.");
    }
  };

  useEffect(() => {
    if (!userId) return;
    const request = { cancelled: false };
    getProfilePageData().then((loaded) => {
      if (!request.cancelled) setComments(loaded);
    });
    return () => {
      request.cancelled = true;
    };
  }, [userId]);

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[{ label: "Profile" }]}
      />
      <PageMain className="max-w-2xl">
        {!ready && <p className="m-0 text-sm text-muted">Loading…</p>}
        {ready && !user && (
          <Link
            to="/login"
            search={{ redirect: "/user/profile" }}
            className="text-accent no-underline hover:underline"
          >
            Log in to see your profile
          </Link>
        )}
        {user && (
          <>
            <section
              className={cn(
                "overflow-hidden rounded-2xl border border-rule bg-paper",
              )}
            >
              <div
                className={cn(
                  "h-20 bg-linear-to-br from-accent/70 via-accent/35",
                  "to-accent-soft",
                )}
              />
              <div className="-mt-8 flex flex-col gap-1 px-4 pb-4">
                <Avatar
                  size="large"
                  username={user.username}
                  src={user.avatarUrl}
                  className="mb-2 ring-4 ring-paper"
                />
                <div className="flex items-center gap-2">
                  <h1 className="m-0 text-2xl font-bold">@{user.username}</h1>
                  {user.role === "admin" && (
                    <span
                      className={cn(
                        "rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px]",
                        "font-semibold text-accent uppercase",
                      )}
                    >
                      Admin
                    </span>
                  )}
                </div>
                {user.email && (
                  <span className="text-sm text-muted">{user.email}</span>
                )}
                <span className="text-sm text-muted">
                  Member since {formatEpochAsDate(user.createdAt.getTime())}
                  {comments &&
                    ` · ${published} published · ${pending} awaiting review`}
                </span>
                <p className="m-0 mt-2 text-xs text-muted">
                  Your tag is shown on your comments and others can mention you
                  as @{user.username}. Tags can't be changed for now.
                </p>
                <Link
                  to="/user/profile/delete"
                  className="self-end text-xs text-muted hover:text-danger"
                >
                  Delete account
                </Link>
              </div>
            </section>
            <section className="flex flex-col gap-2">
              <h2 className="m-0 text-lg font-semibold">My comments</h2>
              {error && <p className="m-0 text-sm text-danger">{error}</p>}
              {!comments && <p className="m-0 text-sm text-muted">Loading…</p>}
              {comments?.length === 0 && (
                <p className="m-0 text-sm text-muted">
                  You haven't commented yet.
                </p>
              )}
              {comments && comments.length > 0 && (
                <ul
                  className={cn(
                    "m-0 flex list-none flex-col divide-y divide-rule",
                    "rounded-2xl border border-rule bg-paper p-0",
                  )}
                >
                  {comments.map((comment) => (
                    <li
                      key={comment.id}
                      className="flex items-start gap-3 px-4 py-3"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs">
                          <a
                            href={`/question-banks/${comment.questionBank}/questions/${comment.questionId}?tab=comments`}
                            className="font-semibold text-accent no-underline hover:underline"
                          >
                            {comment.questionBank.toUpperCase()} ·{" "}
                            {comment.questionId}
                          </a>
                          <span className="text-muted">
                            {comment.isReply ? "Reply" : "Comment"} ·{" "}
                            {formatEpochAsDate(comment.createdAt)}
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-1.5 text-[10px]",
                              comment.status === "approved" &&
                                "border-success text-success",
                              comment.status === "pending" &&
                                "border-warning text-warning",
                              comment.status === "rejected" &&
                                "border-danger text-danger",
                            )}
                          >
                            {STATUS_LABELS[comment.status]}
                          </span>
                        </div>
                        <p className="m-0 line-clamp-3 text-sm whitespace-pre-line">
                          {comment.body}
                        </p>
                      </div>
                      <Button
                        size="small"
                        aria-label="Delete comment"
                        variant={
                          confirmingId === comment.id ? "danger" : "default"
                        }
                        className="shrink-0"
                        onBlur={() => setConfirmingId(undefined)}
                        onClick={() => {
                          if (confirmingId !== comment.id) {
                            setConfirmingId(comment.id);
                            return;
                          }
                          setConfirmingId(undefined);
                          deleteComment(comment.id);
                        }}
                      >
                        <TrashIcon />
                        {confirmingId === comment.id && "Confirm"}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(user)/user/profile")({
  ssr: false,
  component: UserProfilePage,
  head: () => ({ meta: [{ title: "Profile · Chair Flight" }] }),
});
