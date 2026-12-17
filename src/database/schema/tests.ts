import * as dz from "drizzle-orm/pg-core";
import { schema } from "./base.ts";
import { profiles } from "./profiles.ts";

type TestQuestionBank = "atpl-a" | "ppl-a" | "b737" | "a320";

type TestStatus = "created" | "started" | "finished";

type TestQuestion = {
  index: number;
  questionId: string;
  templateId: string;
  selectedOptionId?: string;
  isFlagged: boolean;
  isExplanationRevealed: boolean;
  isResultRevealed: boolean;
  correctOptionId: string;
  seed: string;
  variant: number;
  revision?: number;
  variantCount: number;
  question: string;
  explanation: string;
  annexes: {
    id: string;
    href: string;
    width: number;
    height: number;
    isExpandable: boolean;
    isEditable: boolean;
    annotations: ({ type: string } & Record<string, unknown>)[];
  }[];
  options: { id: string; text: string }[];
};

export const tests = schema
  .table(
    "tests",
    {
      id: dz.text().primaryKey(),
      userId: dz
        .uuid("user_id")
        .notNull()
        .references(() => profiles.id, { onDelete: "cascade" }),
      questionBank: dz
        .text("question_bank")
        .$type<TestQuestionBank>()
        .notNull(),
      title: dz.text().notNull(),
      mode: dz.text().$type<"exam" | "study">().notNull(),
      status: dz.text().$type<TestStatus>().notNull(),
      timeSpentInMs: dz.integer("time_spent_in_ms").notNull(),
      timeLimitInMs: dz.integer("time_limit_in_ms"),
      passingGrade: dz.integer("passing_grade").notNull(),
      currentQuestionIndex: dz.integer("current_question_index").notNull(),
      questions: dz.jsonb().$type<TestQuestion[]>().notNull(),
      createdAt: dz.timestamp("created_at", { withTimezone: true }).notNull(),
      startedAt: dz.timestamp("started_at", { withTimezone: true }),
      finishedAt: dz.timestamp("finished_at", { withTimezone: true }),
      updatedAt: dz
        .timestamp("updated_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
    },
    (table) => [
      dz
        .index("tests_user_id_question_bank_created_at_idx")
        .on(table.userId, table.questionBank, table.createdAt),
    ],
  )
  .enableRLS();
