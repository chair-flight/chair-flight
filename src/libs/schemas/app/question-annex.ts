import { z } from "zod/mini";

export type QuestionAnnex = {
  id: string;
  href: string;
  width: number;
  height: number;
};

export const questionAnnexSchema = z.object({
  id: z.string(),
  href: z.string(),
  width: z.number(),
  height: z.number(),
}) satisfies z.ZodMiniType<QuestionAnnex>;
