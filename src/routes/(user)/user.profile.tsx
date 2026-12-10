import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { formatEpochAsDate } from "../../libs/base/format-values";
import { Avatar } from "../../libs/ui/components/base/avatar";
import { PageContainer } from "../../libs/ui/components/base/page-container";
import { PageHeader } from "../../libs/ui/components/base/page-header";
import { PageMain } from "../../libs/ui/components/base/page-main";
import { cn } from "../../libs/ui/utils/cn";
import { useCurrentUser } from "../-hooks/use-current-user";
import type { FC } from "react";

const UserProfilePage: FC = () => {
  const navigate = useNavigate();
  const { user, ready } = useCurrentUser();

  useEffect(() => {
    if (!ready || user) return;
    navigate({
      to: "/login",
      search: { redirect: "/user/profile" },
      replace: true,
    });
  }, [ready, user, navigate]);

  return (
    <PageContainer type="scroll">
      <PageHeader
        showLoginButton
        showThemeButton
        breadcrumbs={[{ label: "Profile" }]}
      />
      <PageMain className="max-w-2xl">
        {!ready && <p className="m-0 text-sm text-muted">Loading…</p>}
        {user && (
          <section
            className={cn(
              "overflow-hidden rounded-2xl border border-rule bg-paper",
            )}
          >
            <div
              className={cn(
                "h-20 bg-linear-to-br from-accent/70 via-accent/35",
                "to-accent-soft",
              )}
            />
            <div className="-mt-8 flex flex-col gap-1 px-4 pb-4">
              <Avatar
                size="large"
                username={user.username}
                src={user.avatarUrl}
                className="mb-2 ring-4 ring-paper"
              />
              <div className="flex items-center gap-2">
                <h1 className="m-0 text-2xl font-bold">@{user.username}</h1>
                {user.role === "admin" && (
                  <span
                    className={cn(
                      "rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px]",
                      "font-semibold text-accent uppercase",
                    )}
                  >
                    Admin
                  </span>
                )}
              </div>
              {user.email && (
                <span className="text-sm text-muted">{user.email}</span>
              )}
              <span className="text-sm text-muted">
                Member since {formatEpochAsDate(user.createdAt.getTime())}
              </span>
              <p className="m-0 mt-2 text-xs text-muted">
                Your tag, @{user.username}, is your public name. Tags can't be
                changed for now.
              </p>
              <Link
                to="/user/profile/delete"
                className="self-end text-xs text-muted hover:text-danger"
              >
                Delete account
              </Link>
            </div>
          </section>
        )}
      </PageMain>
    </PageContainer>
  );
};

export const Route = createFileRoute("/(user)/user/profile")({
  ssr: false,
  component: UserProfilePage,
  head: () => ({ meta: [{ title: "Profile · Chair Flight" }] }),
});
