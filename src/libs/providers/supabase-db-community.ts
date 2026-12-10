import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNotNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  profiles,
  questionCommentReactions,
  questionComments,
} from "../../database";
import { getSupabaseDb } from "./supabase-db";
import type { CommentReaction } from "../schemas/comment-reaction";

type CommentStatus = "pending" | "approved" | "rejected";

class SupabaseDbCommunity {
  public async readProfile(userId: string) {
    const [profile] = await getSupabaseDb()
      .select({
        id: profiles.id,
        username: profiles.username,
        role: profiles.role,
        avatarUrl: profiles.avatarUrl,
        createdAt: profiles.createdAt,
      })
      .from(profiles)
      .where(eq(profiles.id, userId));
    return profile ?? null;
  }

  public async hasAuthUser(userId: string) {
    const rows = await getSupabaseDb().execute(
      sql`select 1 from auth.users where id = ${userId}`,
    );
    return rows.length > 0;
  }

  public async insertProfile(
    userId: string,
    username: string,
    avatarUrl: string | null,
  ) {
    const [profile] = await getSupabaseDb()
      .insert(profiles)
      .values({ id: userId, username, avatarUrl })
      .onConflictDoNothing()
      .returning({
        id: profiles.id,
        username: profiles.username,
        role: profiles.role,
        avatarUrl: profiles.avatarUrl,
        createdAt: profiles.createdAt,
      });
    return profile ?? null;
  }

  public async updateAvatarUrl(userId: string, avatarUrl: string) {
    await getSupabaseDb()
      .update(profiles)
      .set({ avatarUrl })
      .where(eq(profiles.id, userId));
  }

  public async listQuestionComments(
    questionBank: string,
    questionId: string,
    viewer: { id: string; role: "user" | "admin" } | null,
  ) {
    const isApproved = eq(questionComments.status, "approved");
    const isPending = eq(questionComments.status, "pending");
    const isOwnPending = and(
      isPending,
      eq(questionComments.authorId, viewer?.id ?? ""),
    );
    const isVisible = (() => {
      if (!viewer) return isApproved;
      if (viewer.role === "admin") return or(isApproved, isPending);
      return or(isApproved, isOwnPending);
    })();
    const reactions = sql<Partial<Record<CommentReaction, number>>>`(
      select coalesce(json_object_agg(reaction, total), '{}') from (
        select ${questionCommentReactions.reaction} as reaction,
          count(*)::int as total
        from ${questionCommentReactions}
        where ${questionCommentReactions.commentId} = ${questionComments.id}
        group by 1
      ) as counts
    )`;
    const reaction = sql<CommentReaction | null>`(
      select ${questionCommentReactions.reaction}
      from ${questionCommentReactions}
      where ${questionCommentReactions.commentId} = ${questionComments.id}
      and ${questionCommentReactions.userId} = ${viewer?.id ?? null}
    )`;
    const rows = await getSupabaseDb()
      .select({
        id: questionComments.id,
        parentId: questionComments.parentId,
        body: questionComments.body,
        status: questionComments.status,
        createdAt: questionComments.createdAt,
        authorId: questionComments.authorId,
        username: profiles.username,
        role: profiles.role,
        avatarUrl: profiles.avatarUrl,
        reactions,
        reaction,
      })
      .from(questionComments)
      .leftJoin(profiles, eq(profiles.id, questionComments.authorId))
      .where(
        and(
          eq(questionComments.questionBank, questionBank),
          eq(questionComments.questionId, questionId),
          isVisible,
        ),
      )
      .orderBy(asc(questionComments.createdAt));
    const topLevelIds = new Set(
      rows.filter((row) => !row.parentId).map((row) => row.id),
    );
    return rows.filter((row) => !row.parentId || topLevelIds.has(row.parentId));
  }

  public async readComment(commentId: string) {
    const [comment] = await getSupabaseDb()
      .select({
        id: questionComments.id,
        questionBank: questionComments.questionBank,
        questionId: questionComments.questionId,
        parentId: questionComments.parentId,
        authorId: questionComments.authorId,
        body: questionComments.body,
        status: questionComments.status,
      })
      .from(questionComments)
      .where(eq(questionComments.id, commentId));
    return comment ?? null;
  }

  public async countPendingComments(authorId: string) {
    const [result] = await getSupabaseDb()
      .select({ total: count() })
      .from(questionComments)
      .where(
        and(
          eq(questionComments.authorId, authorId),
          eq(questionComments.status, "pending"),
        ),
      );
    return result?.total ?? 0;
  }

  public async insertComment(comment: {
    questionBank: string;
    questionId: string;
    parentId: string | null;
    authorId: string;
    body: string;
    status: CommentStatus;
  }) {
    const reviewedAt = comment.status === "approved" ? new Date() : null;
    const [inserted] = await getSupabaseDb()
      .insert(questionComments)
      .values({ ...comment, reviewedAt })
      .returning({ id: questionComments.id });
    if (!inserted) throw new Error("Could not save the comment.");
    return inserted;
  }

  // One reaction per user: the same one again removes it, another replaces it.
  public async toggleReaction(
    commentId: string,
    userId: string,
    reaction: CommentReaction,
  ) {
    const db = getSupabaseDb();
    const removed = await db
      .delete(questionCommentReactions)
      .where(
        and(
          eq(questionCommentReactions.commentId, commentId),
          eq(questionCommentReactions.userId, userId),
          eq(questionCommentReactions.reaction, reaction),
        ),
      )
      .returning({ commentId: questionCommentReactions.commentId });
    if (removed.length > 0) return { reaction: null };
    await db
      .insert(questionCommentReactions)
      .values({ commentId, userId, reaction })
      .onConflictDoUpdate({
        target: [
          questionCommentReactions.commentId,
          questionCommentReactions.userId,
        ],
        set: { reaction },
      });
    return { reaction };
  }

  // Comments with replies keep their place in the thread as "[deleted]".
  public async deleteComments(where: { authorId: string; commentId?: string }) {
    const isTarget = and(
      eq(questionComments.authorId, where.authorId),
      where.commentId ? eq(questionComments.id, where.commentId) : undefined,
    );
    const hasReplies = inArray(
      questionComments.id,
      getSupabaseDb()
        .selectDistinct({ id: questionComments.parentId })
        .from(questionComments)
        .where(isNotNull(questionComments.parentId)),
    );
    await getSupabaseDb().transaction(async (transaction) => {
      await transaction
        .delete(questionCommentReactions)
        .where(
          inArray(
            questionCommentReactions.commentId,
            transaction
              .select({ id: questionComments.id })
              .from(questionComments)
              .where(and(isTarget, hasReplies)),
          ),
        );
      await transaction
        .update(questionComments)
        .set({ body: "", authorId: null })
        .where(and(isTarget, hasReplies));
      await transaction.delete(questionComments).where(isTarget);
    });
  }

  public async deleteAccount(userId: string, comments: "anonymize" | "delete") {
    if (comments === "delete") await this.deleteComments({ authorId: userId });
    await getSupabaseDb().transaction(async (transaction) => {
      await transaction
        .delete(questionComments)
        .where(
          and(
            eq(questionComments.authorId, userId),
            ne(questionComments.status, "approved"),
          ),
        );
      await transaction.delete(profiles).where(eq(profiles.id, userId));
      await transaction.execute(
        sql`delete from auth.users where id = ${userId}`,
      );
    });
  }

  public async listAuthorComments(authorId: string) {
    return getSupabaseDb()
      .select({
        id: questionComments.id,
        questionBank: questionComments.questionBank,
        questionId: questionComments.questionId,
        parentId: questionComments.parentId,
        body: questionComments.body,
        status: questionComments.status,
        createdAt: questionComments.createdAt,
      })
      .from(questionComments)
      .where(eq(questionComments.authorId, authorId))
      .orderBy(desc(questionComments.createdAt))
      .limit(200);
  }

  public async listCommentsForReview(status: CommentStatus) {
    const parents = alias(questionComments, "parents");
    const parentAuthors = alias(profiles, "parent_authors");
    return getSupabaseDb()
      .select({
        id: questionComments.id,
        questionBank: questionComments.questionBank,
        questionId: questionComments.questionId,
        body: questionComments.body,
        status: questionComments.status,
        createdAt: questionComments.createdAt,
        username: profiles.username,
        parentBody: parents.body,
        parentUsername: parentAuthors.username,
      })
      .from(questionComments)
      .leftJoin(profiles, eq(profiles.id, questionComments.authorId))
      .leftJoin(parents, eq(parents.id, questionComments.parentId))
      .leftJoin(parentAuthors, eq(parentAuthors.id, parents.authorId))
      .where(eq(questionComments.status, status))
      .orderBy(
        status === "pending"
          ? asc(questionComments.createdAt)
          : desc(questionComments.createdAt),
      )
      .limit(100);
  }

  public async updateCommentStatus(commentId: string, status: CommentStatus) {
    const [updated] = await getSupabaseDb()
      .update(questionComments)
      .set({ status, reviewedAt: new Date() })
      .where(eq(questionComments.id, commentId))
      .returning({ id: questionComments.id, status: questionComments.status });
    if (!updated) throw new Error("Comment not found.");
    return updated;
  }

  public async countCommentsByStatus(authorId?: string) {
    return getSupabaseDb()
      .select({ status: questionComments.status, comments: count() })
      .from(questionComments)
      .where(authorId ? eq(questionComments.authorId, authorId) : undefined)
      .groupBy(questionComments.status);
  }
}

let instance: SupabaseDbCommunity | null = null;

export const getSupabaseCommunity = () => {
  instance ??= new SupabaseDbCommunity();
  return instance;
};
