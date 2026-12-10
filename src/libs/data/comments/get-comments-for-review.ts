import { and, asc, desc, eq, ilike, ne, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { profiles, questionComments } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const getCommentsForReview = async (filters: {
  status: (typeof questionComments.$inferSelect)["status"] | null;
  questionBank: string | null;
  query: string;
  order: "newest" | "oldest";
}): Promise<
  (Pick<
    typeof questionComments.$inferSelect,
    | "id"
    | "questionBank"
    | "questionId"
    | "body"
    | "status"
    | "rejectionReason"
    | "createdAt"
    | "reviewedAt"
  > & {
    username: string | null;
    parentBody: string | null;
    parentUsername: string | null;
  })[]
> => {
  const parents = alias(questionComments, "parents");
  const parentAuthors = alias(profiles, "parent_authors");
  const { status, questionBank, query, order } = filters;
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const matchesQuery = or(
    ilike(questionComments.body, pattern),
    ilike(questionComments.questionId, pattern),
    ilike(profiles.username, pattern),
  );
  return getSupabaseDb()
    .select({
      id: questionComments.id,
      questionBank: questionComments.questionBank,
      questionId: questionComments.questionId,
      body: questionComments.body,
      status: questionComments.status,
      rejectionReason: questionComments.rejectionReason,
      createdAt: questionComments.createdAt,
      reviewedAt: questionComments.reviewedAt,
      username: profiles.username,
      parentBody: parents.body,
      parentUsername: parentAuthors.username,
    })
    .from(questionComments)
    .leftJoin(profiles, eq(profiles.id, questionComments.authorId))
    .leftJoin(parents, eq(parents.id, questionComments.parentId))
    .leftJoin(parentAuthors, eq(parentAuthors.id, parents.authorId))
    .where(
      and(
        ne(questionComments.body, ""),
        status ? eq(questionComments.status, status) : undefined,
        questionBank
          ? eq(questionComments.questionBank, questionBank)
          : undefined,
        query ? matchesQuery : undefined,
      ),
    )
    .orderBy(
      order === "oldest"
        ? asc(questionComments.createdAt)
        : desc(questionComments.createdAt),
    )
    .limit(100);
};
