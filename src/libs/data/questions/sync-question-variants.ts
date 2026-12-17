import { and, eq, max, sql } from "drizzle-orm";
import {
  questions,
  questionVariantRevisions,
  questionVariants,
} from "../../../database/index.ts";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { QuestionBankVariantMultipleChoice } from "../../schemas/question-bank-index/question-bank-index-question-variant-multiple-choice.ts";

export const syncQuestionVariants = async (
  db: PostgresJsDatabase,
  entries: {
    bank: string;
    id: string;
    deleted: boolean;
    retired: number[];
    variants: QuestionBankVariantMultipleChoice[];
  }[],
) => {
  const byId = new Map(entries.map((q) => [q.id, q]));
  if (byId.size !== entries.length) {
    throw new Error("Duplicate question ID across banks.");
  }
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext('chair_flight.questions'))`,
    );
    const storedQuestions = await tx.select().from(questions);
    for (const { id } of storedQuestions) {
      if (!byId.has(id)) throw new Error(`Missing tombstone for ${id}.`);
    }
    const existing = new Map(storedQuestions.map((q) => [q.id, q]));
    const storedVariants = await tx
      .select({
        questionId: questionVariants.questionId,
        variantId: questionVariants.variantId,
        deleted: questionVariants.deleted,
        revision: max(questionVariantRevisions.revision),
      })
      .from(questionVariants)
      .leftJoin(
        questionVariantRevisions,
        and(
          eq(questionVariants.questionId, questionVariantRevisions.questionId),
          eq(questionVariants.variantId, questionVariantRevisions.variantId),
        ),
      )
      .groupBy(questionVariants.questionId, questionVariants.variantId);
    const stored = new Map(
      storedVariants.map((v) => [`${v.questionId}-V${v.variantId}`, v]),
    );
    const changedQuestions: (typeof questions.$inferInsert)[] = [];
    const changedVariants: (typeof questionVariants.$inferInsert)[] = [];
    const revisions: (typeof questionVariantRevisions.$inferInsert)[] = [];
    for (const { id, bank, deleted, retired, variants } of entries) {
      const previous = existing.get(id);
      if (previous && previous.bank !== bank) {
        throw new Error(`${id} belongs to ${previous.bank}.`);
      }
      if (previous?.deleted && !deleted) throw new Error(`${id} was deleted.`);
      if (previous?.deleted !== deleted) {
        changedQuestions.push({ id, bank, deleted });
      }
      for (const variantId of retired) {
        const key = `${id}-V${variantId}`;
        if (!stored.get(key)?.deleted) {
          changedVariants.push({ questionId: id, variantId, deleted: true });
        }
      }
      for (const { variantId, revision, ...content } of variants) {
        const key = `${id}-V${variantId}`;
        const prior = stored.get(key);
        if (prior?.deleted) throw new Error(`${key} was deleted.`);
        if (!prior) {
          changedVariants.push({ questionId: id, variantId, deleted: false });
        }
        if (revision > (prior?.revision ?? 0)) {
          revisions.push({ questionId: id, variantId, revision, content });
        }
      }
    }
    for (const { questionId, variantId, deleted } of storedVariants) {
      const entry = byId.get(questionId);
      if (!entry) continue;
      if (entry.deleted && !deleted) {
        changedVariants.push({ questionId, variantId, deleted: true });
      }
      if (
        !entry.deleted &&
        variantId > entry.variants.length + entry.retired.length
      ) {
        throw new Error(`Missing tombstone for ${questionId}-V${variantId}.`);
      }
    }
    if (changedQuestions.length) {
      await tx
        .insert(questions)
        .values(changedQuestions)
        .onConflictDoUpdate({ target: questions.id, set: { deleted: true } });
    }
    const batchSize = 1000;
    for (const start of Array.from(
      { length: Math.ceil(changedVariants.length / batchSize) },
      (_, i) => i * batchSize,
    )) {
      await tx
        .insert(questionVariants)
        .values(changedVariants.slice(start, start + batchSize))
        .onConflictDoUpdate({
          target: [questionVariants.questionId, questionVariants.variantId],
          set: { deleted: true },
        });
    }
    for (const start of Array.from(
      { length: Math.ceil(revisions.length / batchSize) },
      (_, i) => i * batchSize,
    )) {
      await tx
        .insert(questionVariantRevisions)
        .values(revisions.slice(start, start + batchSize));
    }
  });
};
