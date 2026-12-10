import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { deleteAccount } from "../../libs/data/user-profile/delete-account";
import { Button } from "../../libs/ui/components/base/button";
import { Input } from "../../libs/ui/components/base/input";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import { getRequestAuth } from "../-server-functions/get-request-auth";
import { setSignedInMarker } from "../-server-functions/set-signed-in-marker";
import { signedInMiddleware } from "../-server-functions/signed-in-middleware";
import type { FC } from "react";

const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([signedInMiddleware])
  .handler(async ({ context }) => {
    await deleteAccount(context.user.id);
    await getRequestAuth()
      .signOut({ scope: "local" })
      .catch(() => undefined);
    setSignedInMarker(false);
  });

const DeleteAccountPage: FC = () => {
  const navigate = useNavigate();
  const { user, reload } = useCurrentUser();
  const [confirmTag, setConfirmTag] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string>();

  const submitDeletion = async (): Promise<void> => {
    setDeleting(true);
    setError(undefined);
    try {
      await deleteMyAccount();
    } catch {
      setError("Could not delete your account.");
      setDeleting(false);
      return;
    }
    await navigate({ to: "/" });
    await reload();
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
        {!user && (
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
              This removes your account, tag, email and avatar for good.
            </p>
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
                onClick={submitDeletion}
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
