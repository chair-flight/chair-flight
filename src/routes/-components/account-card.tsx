import { Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { formatEpochAsDate } from "../../libs/base/format-values";
import { Avatar } from "../../libs/ui/components/base/avatar";
import { LogoutIcon } from "../../libs/ui/components/icons/logout-icon";
import { ShieldIcon } from "../../libs/ui/components/icons/shield-icon";
import { UserIcon } from "../../libs/ui/components/icons/user-icon";
import { useDisclose } from "../../libs/ui/hooks/use-disclose";
import { cn } from "../../libs/ui/utils/cn";
import { GLOBAL_EVENTS } from "../../libs/ui/utils/global-events";
import { useCurrentUser } from "../-hooks/use-current-user";
import { getRequestAuth } from "../-server-functions/get-request-auth";
import { setSignedInMarker } from "../-server-functions/set-signed-in-marker";
import type { FC } from "react";

const LINK_CLASS = cn(
  "flex cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent",
  "px-2 py-2 text-left text-sm text-ink no-underline hover:bg-accent-soft",
);

const signOutOfSession = createServerFn({ method: "POST" }).handler(
  async () => {
    await getRequestAuth().signOut();
    setSignedInMarker(false);
  },
);

export const AccountCard: FC = () => {
  const disclose = useDisclose();
  const navigate = useNavigate();
  const { user, reload } = useCurrentUser();
  const isOpen = disclose.isOpen && !!user;

  const signOut = async (): Promise<void> => {
    disclose.close();
    await signOutOfSession();
    await reload();
  };

  useEffect(() => {
    const toggle = (): void => {
      if (user) {
        disclose.toggle();
        return;
      }
      const redirect = `${window.location.pathname}${window.location.search}`;
      navigate({ to: "/login", search: { redirect } });
    };
    window.addEventListener(GLOBAL_EVENTS.accountOpen, toggle);
    return () => window.removeEventListener(GLOBAL_EVENTS.accountOpen, toggle);
  }, [user, disclose.toggle, navigate]);

  useEffect(() => {
    if (!isOpen) return;
    const close = disclose.close;
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, disclose.close]);

  if (!isOpen || !user) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Close account"
        className="fixed inset-0 z-40 cursor-default border-0 bg-transparent"
        onClick={disclose.close}
      />
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 top-11 z-50 px-2",
          "max-md:top-13 lg:px-4",
        )}
      >
        <section
          aria-label="Account"
          className={cn(
            "pointer-events-auto ml-auto flex w-72 max-w-full flex-col",
            "overflow-hidden rounded-2xl border border-rule bg-paper shadow-xl",
            "xl:mr-[calc((100vw-72rem)/2-1rem)]",
          )}
        >
          <div
            className={cn(
              "h-14 bg-linear-to-br from-accent/70 via-accent/35",
              "to-accent-soft",
            )}
          />
          <div className="-mt-8 flex flex-col gap-3 px-4 pb-4">
            <Avatar
              size="large"
              username={user.username}
              src={user.avatarUrl}
              className="ring-4 ring-paper"
            />
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <strong className="truncate text-base">@{user.username}</strong>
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
                <span className="truncate text-xs text-muted">
                  {user.email}
                </span>
              )}
              <span className="text-xs text-muted">
                Member since {formatEpochAsDate(user.createdAt.getTime())}
              </span>
            </div>
            <nav className="-mx-2 flex flex-col border-t border-rule pt-2">
              <Link
                to="/user/profile"
                className={LINK_CLASS}
                onClick={disclose.close}
              >
                <UserIcon />
                Profile and comments
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className={LINK_CLASS}
                  onClick={disclose.close}
                >
                  <ShieldIcon />
                  Admin
                </Link>
              )}
              <button type="button" className={LINK_CLASS} onClick={signOut}>
                <LogoutIcon />
                Log out
              </button>
            </nav>
          </div>
        </section>
      </div>
    </>
  );
};
