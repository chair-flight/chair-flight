import { z } from "zod/mini";

export type QuestionBankIndexAnnex = {
  id: string;
  href: string;
  format: "svg" | "webp";
  width: number;
  height: number;
  description: string;
};

export const questionBankIndexAnnexSchema = z.object({
  id: z.string(),
  href: z.string(),
  format: z.enum(["svg", "webp"]),
  width: z.number(),
  height: z.number(),
  description: z.string(),
}) satisfies z.ZodMiniType<QuestionBankIndexAnnex>;
