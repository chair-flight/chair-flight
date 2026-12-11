import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { QuestionBankAnnexFiles } from "../../libs/providers/question-bank-annex-files";
import { questionBankNameSchema } from "../../libs/schemas/question-bank-raw/question-bank-name";
import { cacheUntilNextBuild } from "../-server/utils/http-responses";

const paramsSchema = z.object({
  questionBank: questionBankNameSchema,
  annexId: z
    .string()
    .check(z.regex(/^Q[A-Z0-9]{4}-A[A-Z]{3}(-[1-9]\d*)?\.svg$/)),
});

export const Route = createFileRoute(
  "/(api)/content/annexes/$questionBank/$annexId",
)({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const notFound = new Response("Annex not found", { status: 404 });
        const parsed = paramsSchema.safeParse(params);
        if (!parsed.success) return notFound.clone();

        const { questionBank } = parsed.data;
        const [annexId] = parsed.data.annexId.split(".");
        const svg = await QuestionBankAnnexFiles.get(questionBank, annexId);
        if (!svg) return notFound.clone();

        return cacheUntilNextBuild(
          new Response(svg, {
            headers: { "Content-Type": "image/svg+xml" },
          }),
        );
      },
    },
  },
});
