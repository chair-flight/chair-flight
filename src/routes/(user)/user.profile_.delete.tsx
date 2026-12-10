import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod/mini";
import { getSupabaseAuthBrowser } from "../../libs/providers/supabase-auth-browser";
import { getSupabaseCommunity } from "../../libs/providers/supabase-db-community";
import { Button } from "../../libs/ui/components/base/button";
import { Input } from "../../libs/ui/components/base/input";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import { authMiddleware } from "../-server-functions/auth-middleware";
import type { FC } from "react";

const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ comments: z.enum(["anonymize", "delete"]) }))
  .handler(async ({ data, context }) => {
    if (!context.user) throw new Error("Log in to delete your account.");
    await getSupabaseCommunity().deleteAccount(context.user.id, data.comments);
  });

const DeleteAccountPage: FC = () => {
  const navigate = useNavigate();
  const { user, ready } = useCurrentUser();
  const [deleteMode, setDeleteMode] = useState<"anonymize" | "delete">(
    "anonymize",
  );
  const [confirmTag, setConfirmTag] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const deleteAccount = async (): Promise<void> => {
    setDeleting(true);
    setError(undefined);
    try {
      await deleteMyAccount({ data: { comments: deleteMode } });
    } catch {
      setError("Could not delete your account.");
      setDeleting(false);
      return;
    }
    await getSupabaseAuthBrowser()
      .signOut({ scope: "local" })
      .catch(() => undefined);
    navigate({ to: "/" });
  };

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[
          { label: "Profile", link: { to: "/user/profile" } },
          { label: "Delete account" },
        ]}
      />
      <PageMain className="max-w-2xl">
        {!ready && <p className="m-0 text-sm text-muted">Loading…</p>}
        {ready && !user && (
          <Link
            to="/login"
            search={{ redirect: "/user/profile/delete" }}
            className="text-accent no-underline hover:underline"
          >
            Log in to delete your account
          </Link>
        )}
        {user && (
          <section
            className={cn(
              "flex flex-col gap-3 rounded-2xl border border-danger/40",
              "bg-paper p-4",
            )}
          >
            <h1 className="m-0 text-lg font-semibold">Delete account</h1>
            <p className="m-0 text-sm text-muted">
              This removes your account, tag, email and avatar for good. Your
              comments that are awaiting review or were rejected are always
              deleted. Choose what happens to your published comments:
            </p>
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input
                type="radio"
                name="delete-mode"
                className="mt-1"
                checked={deleteMode === "anonymize"}
                onChange={() => setDeleteMode("anonymize")}
              />
              <span>
                <strong>Anonymize them.</strong> They stay visible to help
                others, shown as [deleted] with no link to you.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input
                type="radio"
                name="delete-mode"
                className="mt-1"
                checked={deleteMode === "delete"}
                onChange={() => setDeleteMode("delete")}
              />
              <span>
                <strong>Delete them.</strong> Comments with replies from others
                keep their place in the thread as [deleted].
              </span>
            </label>
            <Input
              label={`Type ${user.username} to confirm`}
              value={confirmTag}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setConfirmTag(event.target.value)}
            />
            {error && <p className="m-0 text-sm text-danger">{error}</p>}
            <div className="flex items-center justify-between gap-3">
              <Link to="/user/profile" className="text-sm text-muted">
                Cancel
              </Link>
              <Button
                variant="danger"
                disabled={deleting || confirmTag !== user.username}
                onClick={deleteAccount}
              >
                {deleting ? "Deleting…" : "Delete my account"}
              </Button>
            </div>
          </section>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(user)/user/profile_/delete")({
  ssr: false,
  component: DeleteAccountPage,
  head: () => ({ meta: [{ title: "Delete account · Chair Flight" }] }),
});
