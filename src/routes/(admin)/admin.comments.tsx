import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import { formatEpochAsDate } from "../../libs/base/format-values";
import { getSupabaseCommunity } from "../../libs/providers/supabase-db-community";
import { Button } from "../../libs/ui/components/base/button";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import { authMiddleware } from "../-server-functions/auth-middleware";
import type { FC } from "react";

const statusSchema = z.enum(["pending", "approved", "rejected"]);

const listComments = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(z.object({ status: statusSchema }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") throw new Error("Admins only.");
    const rows = await getSupabaseCommunity().listCommentsForReview(
      data.status,
    );
    return rows.map((row) => ({ ...row, createdAt: row.createdAt.getTime() }));
  });

const reviewComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({ id: z.uuid(), status: z.enum(["approved", "rejected"]) }),
  )
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") throw new Error("Admins only.");
    return getSupabaseCommunity().updateCommentStatus(data.id, data.status);
  });

type ReviewComment = Awaited<ReturnType<typeof listComments>>[number];

const AdminCommentsPage: FC = () => {
  const { status } = Route.useSearch();
  const { user, ready } = useCurrentUser();
  const [comments, setComments] = useState<ReviewComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    const request = { cancelled: false };
    setLoading(true);
    setError(undefined);
    listComments({ data: { status } })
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
  }, [isAdmin, status]);

  const review = async (
    id: string,
    nextStatus: "approved" | "rejected",
  ): Promise<void> => {
    try {
      await reviewComment({ data: { id, status: nextStatus } });
      setComments((previous) =>
        previous.filter((comment) => comment.id !== id),
      );
    } catch {
      setError("Could not update the comment.");
    }
  };

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[
          { label: "Admin", link: { to: "/admin" } },
          { label: "Comments" },
        ]}
      />
      <PageMain className="max-w-3xl">
        <h1 className="m-0 text-2xl font-bold sm:text-3xl">Comments</h1>
        {!ready && <p className="m-0 text-sm text-muted">Loading…</p>}
        {ready && !user && (
          <Link
            to="/login"
            search={{ redirect: "/admin/comments" }}
            className="text-accent no-underline hover:underline"
          >
            Log in
          </Link>
        )}
        {ready && user && !isAdmin && (
          <p className="m-0 text-sm text-muted">This page is for admins.</p>
        )}
        {isAdmin && (
          <>
            <nav className="flex gap-2">
              {statusSchema.options.map((option) => (
                <Link
                  key={option}
                  to="/admin/comments"
                  search={{ status: option }}
                  className={cn(
                    "rounded-full border border-rule-strong px-3 py-1 text-xs",
                    "font-semibold text-ink no-underline capitalize",
                    option === status && "border-accent bg-accent text-white",
                  )}
                >
                  {option}
                </Link>
              ))}
            </nav>
            {error && <p className="m-0 text-sm text-danger">{error}</p>}
            {loading && <p className="m-0 text-sm text-muted">Loading…</p>}
            {!loading && comments.length === 0 && (
              <p className="m-0 text-sm text-muted">Nothing here.</p>
            )}
            {comments.map((comment) => (
              <article
                key={comment.id}
                className={cn(
                  "flex flex-col gap-2 rounded-2xl border border-rule bg-paper",
                  "p-4",
                )}
              >
                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                  <span className="font-semibold text-ink">
                    {comment.username ? `@${comment.username}` : "[deleted]"}
                  </span>
                  <span className="text-muted">
                    {formatEpochAsDate(comment.createdAt)}
                  </span>
                  <a
                    href={`/question-banks/${comment.questionBank}/questions/${comment.questionId}?tab=comments`}
                    className="ml-auto font-mono text-accent"
                  >
                    {comment.questionBank} · {comment.questionId}
                  </a>
                </div>
                {comment.parentBody && (
                  <p
                    className={cn(
                      "m-0 border-l-2 border-rule pl-3 text-xs text-muted",
                      "line-clamp-3 whitespace-pre-wrap",
                    )}
                  >
                    Replying to @{comment.parentUsername}: {comment.parentBody}
                  </p>
                )}
                <p className="m-0 text-sm wrap-break-word whitespace-pre-wrap">
                  {comment.body}
                </p>
                <div className="flex justify-end gap-2">
                  {status !== "rejected" && (
                    <Button
                      variant="danger"
                      onClick={() => review(comment.id, "rejected")}
                    >
                      Reject
                    </Button>
                  )}
                  {status !== "approved" && (
                    <Button
                      variant="success"
                      onClick={() => review(comment.id, "approved")}
                    >
                      Approve
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(admin)/admin/comments")({
  ssr: false,
  component: AdminCommentsPage,
  validateSearch: z.object({
    status: z.catch(statusSchema, "pending"),
  }),
  head: () => ({ meta: [{ title: "Comments · Chair Flight" }] }),
});
