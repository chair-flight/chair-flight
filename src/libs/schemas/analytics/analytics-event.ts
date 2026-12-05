import { z } from "zod/mini";
import { questionBankNameSchema } from "../question-bank-raw/question-bank-name.ts";
import type { QuestionBankName } from "../question-bank-raw/question-bank-name.ts";

export type AnalyticsEvent =
  | {
      name: "created-test";
      payload: {
        testId: string;
        questionBank: QuestionBankName;
        createdAtEpochMs: number;
        mode: "exam" | "study";
        subject: string | null;
        learningObjectiveIds: string[];
        numberOfQuestions: number;
        durationInMs: number;
      };
    }
  | {
      name: "finished-test";
      payload: {
        testId: string;
        score: number;
      };
    }
  | {
      name: "error";
      payload: {
        message: string;
        event: unknown;
      };
    };

const idSchema = z.string().check(z.minLength(1), z.maxLength(64));

export const analyticsEventSchema = z.discriminatedUnion("name", [
  z.object({
    name: z.literal("created-test"),
    payload: z.object({
      testId: idSchema,
      questionBank: questionBankNameSchema,
      createdAtEpochMs: z.int().check(z.nonnegative()),
      mode: z.enum(["exam", "study"]),
      subject: z.nullable(idSchema),
      learningObjectiveIds: z.array(idSchema).check(z.maxLength(500)),
      numberOfQuestions: z.int().check(z.minimum(1), z.maximum(200)),
      durationInMs: z.int().check(z.nonnegative()),
    }),
  }),
  z.object({
    name: z.literal("finished-test"),
    payload: z.object({
      testId: idSchema,
      score: z.int().check(z.minimum(0), z.maximum(100)),
    }),
  }),
  z.object({
    name: z.literal("error"),
    payload: z.object({
      message: z.string().check(z.maxLength(2000)),
      event: z.unknown(),
    }),
  }),
]) satisfies z.ZodMiniType<AnalyticsEvent>;
