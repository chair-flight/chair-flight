import { z } from "zod/mini";

export type QuestionBankIndexAnnex = {
  id: string;
  href: string;
  format: "svg";
  width: number;
  height: number;
  description: string;
};

export const questionBankIndexAnnexSchema = z.object({
  id: z.string(),
  href: z.string(),
  format: z.literal("svg"),
  width: z.number(),
  height: z.number(),
  description: z.string(),
}) satisfies z.ZodMiniType<QuestionBankIndexAnnex>;
