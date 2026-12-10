import { createFileRoute } from "@tanstack/react-router";
import { deleteExpiredRejections } from "../../libs/data/comments/delete-expired-rejections";

export const Route = createFileRoute(
  "/(api)/api/cron/delete-rejected-comments",
)({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const secret = process.env.CRON_SECRET;
        const authorization = request.headers.get("authorization");
        if (!secret || authorization !== `Bearer ${secret}`) {
          return new Response("Unauthorized", { status: 401 });
        }
        const deleted = await deleteExpiredRejections();
        return Response.json({ deleted });
      },
    },
  },
});
