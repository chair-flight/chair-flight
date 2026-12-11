import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { mustBeAdmin } from "../-server/middleware/auth-guards-middleware";

const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([mustBeAdmin])
  .handler(async () => {});

export const Route = createFileRoute("/(admin)/admin")({
  beforeLoad: () => checkIsAdmin(),
});
