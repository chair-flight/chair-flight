import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod/mini";
import {
  formatDaysUntilDeletion,
  formatEpochAsDate,
} from "../../libs/base/format-values";
import { getCommentsForReview } from "../../libs/data/comments/get-comments-for-review";
import { updateCommentStatus } from "../../libs/data/comments/update-comment-status";
import { questionBankNameSchema } from "../../libs/schemas/question-bank-raw/question-bank-name";
import {
  rejectionReasonKeys,
  rejectionReasonLabels,
} from "../../libs/schemas/rejection-reason";
import { Button } from "../../libs/ui/components/base/button";
import { Input } from "../../libs/ui/components/base/input";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { ChevronRightIcon } from "../../libs/ui/components/icons/chevron-right-icon";
import { cn } from "../../libs/ui/utils/cn";
import { ForbiddenPage } from "../-error-pages/403";
import { useCurrentUser } from "../-hooks/use-current-user";
import { adminMiddleware } from "../-server-functions/admin-middleware";
import type { FC } from "react";
import type { RejectionReason } from "../../libs/schemas/rejection-reason";

const statusSchema = z.enum([
  "all",
  "pending",
  "approved",
  "completed",
  "rejected",
]);
const bankSchema = z.enum(["all", ...questionBankNameSchema.options]);
const orderSchema = z.enum(["newest", "oldest"]);

const listComments = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .validator(
    z.object({
      status: statusSchema,
      bank: bankSchema,
      query: z.string().check(z.maxLength(100)),
      order: orderSchema,
    }),
  )
  .handler(async ({ data }) => {
    const rows = await getCommentsForReview({
      status: data.status === "all" ? null : data.status,
      questionBank: data.bank === "all" ? null : data.bank,
      query: data.query,
      order: data.order,
    });
    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.getTime(),
      reviewedAt: row.reviewedAt?.getTime() ?? null,
    }));
  });

const reviewComment = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(
    z.discriminatedUnion("status", [
      z.object({ id: z.uuid(), status: z.literal("approved") }),
      z.object({ id: z.uuid(), status: z.literal("completed") }),
      z.object({ id: z.uuid(), status: z.literal("pending") }),
      z.object({
        id: z.uuid(),
        status: z.literal("rejected"),
        reason: z.enum(rejectionReasonKeys),
      }),
    ]),
  )
  .handler(async ({ data }) => {
    const reason = data.status === "rejected" ? data.reason : null;
    return updateCommentStatus(data.id, data.status, reason);
  });

type ReviewComment = Awaited<ReturnType<typeof listComments>>[number];

const AdminCommentsPage: FC = () => {
  const { status, bank, order } = Route.useSearch();
  const navigate = useNavigate();
  const { user, ready } = useCurrentUser();
  const [comments, setComments] = useState<ReviewComment[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const isAdmin = user?.role === "admin";

  const filter = (next: {
    status?: typeof status;
    bank?: typeof bank;
    order?: typeof order;
  }): void => {
    navigate({
      to: "/admin/comments",
      search: { status, bank, order, ...next },
      replace: true,
    });
  };

  const review = async (
    id: string,
    next:
      | { status: "pending" | "approved" | "completed" }
      | { reason: RejectionReason },
  ): Promise<void> => {
    setError(undefined);
    const status = "reason" in next ? "rejected" : next.status;
    const rejectionReason = "reason" in next ? next.reason : null;
    try {
      await reviewComment({
        data:
          "reason" in next
            ? { id, status: "rejected", reason: next.reason }
            : { id, status: next.status },
      });
      setComments((previous) =>
        previous.map((comment) => {
          if (comment.id !== id) return comment;
          const reviewedAt = Date.now();
          return { ...comment, status, rejectionReason, reviewedAt };
        }),
      );
    } catch {
      setError("Could not update the comment.");
    }
  };

  useEffect(() => {
    if (!ready || user) return;
    navigate({
      to: "/login",
      search: { redirect: "/admin/comments" },
      replace: true,
    });
  }, [ready, user, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    const request = { cancelled: false };
    const timeout = setTimeout(() => {
      setError(undefined);
      listComments({ data: { status, bank, query: query.trim(), order } })
        .then((loaded) => {
          if (request.cancelled) return;
          setComments(loaded);
        })
        .catch(() => {
          if (!request.cancelled) setError("Could not load comments.");
        })
        .finally(() => {
          if (!request.cancelled) setLoading(false);
        });
    }, 200);
    return () => {
      request.cancelled = true;
      clearTimeout(timeout);
    };
  }, [isAdmin, status, bank, query, order]);

  if (user && !isAdmin) return <ForbiddenPage />;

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
      <PageMain className="max-w-7xl">
        <h1 className="m-0 text-2xl font-bold sm:text-3xl">Comments</h1>
        {!isAdmin && <p className="m-0 text-sm text-muted">Loading…</p>}
        {isAdmin && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-48 flex-1">
                <Input
                  label="Search"
                  hideLabel
                  type="search"
                  placeholder="Search text, author or question id"
                  maxLength={100}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <span className="relative inline-flex">
                <select
                  aria-label="Status"
                  className={cn(
                    "h-8 cursor-pointer appearance-none rounded-md pr-8 pl-3",
                    "border border-rule-strong bg-paper text-[13px] text-ink",
                  )}
                  value={status}
                  onChange={(event) => {
                    filter({ status: statusSchema.parse(event.target.value) });
                  }}
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                </select>
                <ChevronRightIcon className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 rotate-90" />
              </span>
              <span className="relative inline-flex">
                <select
                  aria-label="Question bank"
                  className={cn(
                    "h-8 cursor-pointer appearance-none rounded-md pr-8 pl-3",
                    "border border-rule-strong bg-paper text-[13px] text-ink",
                  )}
                  value={bank}
                  onChange={(event) => {
                    filter({ bank: bankSchema.parse(event.target.value) });
                  }}
                >
                  {bankSchema.options.map((option) => (
                    <option key={option} value={option}>
                      {option === "all" ? "All banks" : option.toUpperCase()}
                    </option>
                  ))}
                </select>
                <ChevronRightIcon className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 rotate-90" />
              </span>
            </div>
            {error && <p className="m-0 text-sm text-danger">{error}</p>}
            <p className="m-0 text-xs text-muted">
              {loading && "Loading…"}
              {!loading && comments.length === 100 && "First 100 comments"}
              {!loading &&
                comments.length < 100 &&
                `${comments.length} comment${comments.length === 1 ? "" : "s"}`}
            </p>
            <div className="overflow-x-auto rounded-xl border border-rule bg-paper">
              <table className="w-full min-w-4xl border-collapse text-left text-[13px]">
                <thead className="border-b border-rule text-xs text-muted">
                  <tr>
                    <th
                      className="px-3 py-2 align-top"
                      aria-sort={
                        order === "newest" ? "descending" : "ascending"
                      }
                    >
                      <button
                        type="button"
                        title="Reverse the order"
                        className={cn(
                          "cursor-pointer border-0 bg-transparent p-0",
                          "font-bold whitespace-nowrap text-ink",
                        )}
                        onClick={() => {
                          const next = order === "newest" ? "oldest" : "newest";
                          filter({ order: next });
                        }}
                      >
                        Posted {order === "newest" ? "↓" : "↑"}
                      </button>
                    </th>
                    <th className="px-3 py-2 align-top">Author</th>
                    <th className="px-3 py-2 align-top">Bank</th>
                    <th className="px-3 py-2 align-top">Question</th>
                    <th className="px-3 py-2 align-top">Comment</th>
                    <th className="px-3 py-2 align-top">Status</th>
                    <th className="px-3 py-2 text-right align-top">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {comments.map((comment) => {
                    const questionHref = `/question-banks/${comment.questionBank}/questions/${comment.questionId}?tab=comments`;
                    const isRejected = comment.status === "rejected";
                    const commentHref = isRejected
                      ? questionHref
                      : `${questionHref}&comment=${comment.id}`;
                    return (
                      <tr key={comment.id}>
                        <td className="px-3 py-2 align-top whitespace-nowrap">
                          {formatEpochAsDate(comment.createdAt)}
                        </td>
                        <td className="px-3 py-2 align-top font-semibold">
                          {comment.username ?? "[deleted]"}
                        </td>
                        <td className="px-3 py-2 align-top whitespace-nowrap uppercase">
                          {comment.questionBank}
                        </td>
                        <td className="px-3 py-2 align-top whitespace-nowrap">
                          <a
                            href={commentHref}
                            className="font-mono text-accent no-underline hover:underline"
                          >
                            {comment.questionId}
                          </a>
                        </td>
                        <td className="px-3 py-2 align-top w-full">
                          {comment.parentBody !== null && (
                            <p className="m-0 line-clamp-1 text-xs text-muted">
                              ↳{" "}
                              {comment.parentBody
                                ? `@${comment.parentUsername}: ${comment.parentBody}`
                                : "[deleted]"}
                            </p>
                          )}
                          {isRejected && (
                            <p className="m-0 wrap-break-word whitespace-pre-wrap">
                              {comment.body}
                            </p>
                          )}
                          {!isRejected && (
                            <a
                              href={commentHref}
                              title="Open this comment"
                              className="block wrap-break-word whitespace-pre-wrap text-ink no-underline hover:underline"
                            >
                              {comment.body}
                            </a>
                          )}
                        </td>
                        <td className="px-3 py-2 align-top min-w-32">
                          <span
                            className={cn(
                              "font-semibold capitalize",
                              comment.status === "approved" && "text-accent",
                              comment.status === "completed" && "text-success",
                              comment.status === "pending" && "text-warning",
                              isRejected && "text-danger",
                            )}
                          >
                            {comment.status}
                          </span>
                          {comment.rejectionReason && (
                            <span className="block text-xs text-muted">
                              {rejectionReasonLabels[comment.rejectionReason]}
                            </span>
                          )}
                          {isRejected && comment.reviewedAt && (
                            <span className="block text-xs text-muted">
                              Deletes{" "}
                              {formatDaysUntilDeletion(comment.reviewedAt)}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 align-top">
                          <div className="flex w-60 justify-end gap-1">
                            {comment.status === "pending" && (
                              <>
                                <Button
                                  className="w-24"
                                  onClick={() => {
                                    review(comment.id, { status: "approved" });
                                  }}
                                >
                                  Approve
                                </Button>
                                <span className="relative inline-flex">
                                  <select
                                    aria-label="Reject with a reason"
                                    className={cn(
                                      "h-8 w-24 cursor-pointer appearance-none rounded-md pr-8 pl-3",
                                      "border border-rule-strong bg-paper text-[13px]",
                                      "font-bold text-ink",
                                    )}
                                    value=""
                                    onChange={(event) => {
                                      const reason = z
                                        .enum(rejectionReasonKeys)
                                        .parse(event.target.value);
                                      review(comment.id, { reason });
                                    }}
                                  >
                                    <option value="" disabled hidden>
                                      Reject
                                    </option>
                                    {rejectionReasonKeys.map((reason) => (
                                      <option key={reason} value={reason}>
                                        {rejectionReasonLabels[reason]}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronRightIcon className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 rotate-90" />
                                </span>
                              </>
                            )}
                            {isRejected && (
                              <Button
                                className="w-36"
                                onClick={() => {
                                  review(comment.id, { status: "pending" });
                                }}
                              >
                                Cancel rejection
                              </Button>
                            )}
                            {comment.status === "approved" && (
                              <>
                                <Button
                                  href={`${commentHref}&replyTo=${comment.id}`}
                                  variant="primary"
                                  className="w-20"
                                >
                                  Reply
                                </Button>
                                <Button
                                  className="w-36"
                                  onClick={() => {
                                    review(comment.id, { status: "completed" });
                                  }}
                                >
                                  No reply needed
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!loading && comments.length === 0 && (
                <p className="m-0 p-3 text-sm text-muted">Nothing here.</p>
              )}
            </div>
          </div>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(admin)/admin/comments")({
  ssr: false,
  component: AdminCommentsPage,
  validateSearch: z.object({
    status: z.catch(statusSchema, "all"),
    bank: z.catch(bankSchema, "all"),
    order: z.catch(orderSchema, "newest"),
  }),
  head: () => ({ meta: [{ title: "Comments · Chair Flight" }] }),
});
