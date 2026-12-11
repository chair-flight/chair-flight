import { z } from "zod/mini";

export type QuestionBankRawAnnex = {
  id: string;
  format: "svg" | "webp";
  width: number;
  height: number;
  description: string;
  source: string;
};

export const questionBankRawAnnexSchema = z.strictObject({
  id: z.string(),
  format: z.enum(["svg", "webp"]),
  width: z.number(),
  height: z.number(),
  description: z._default(z.string(), ""),
  source: z._default(z.string(), ""),
}) satisfies z.ZodMiniType<QuestionBankRawAnnex>;
