import { createServerFn } from "@tanstack/react-start";
import { useSyncExternalStore } from "react";
import { getSupabaseAuthBrowser } from "../../libs/providers/supabase-auth-browser";
import { authMiddleware } from "../-server-functions/auth-middleware";

type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>;

type Snapshot = {
  user: CurrentUser;
  ready: boolean;
};

const getCurrentUser = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => context.user);

const LOADING: Snapshot = { user: null, ready: false };
const LISTENERS = new Set<() => void>();
const STORE = { snapshot: LOADING, started: false };

const publish = (snapshot: Snapshot): void => {
  STORE.snapshot = snapshot;
  document.documentElement.toggleAttribute("data-signed-in", !!snapshot.user);
  for (const listener of LISTENERS) listener();
};

const refresh = async (hasSession: boolean): Promise<void> => {
  if (!hasSession) return publish({ user: null, ready: true });
  try {
    const user = await getCurrentUser();
    publish({ user, ready: true });
  } catch {
    publish({ user: null, ready: true });
  }
};

const start = (): void => {
  if (STORE.started) return;
  STORE.started = true;
  try {
    getSupabaseAuthBrowser().onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      setTimeout(() => refresh(!!session), 0);
    });
  } catch {
    publish({ user: null, ready: true });
  }
};

const subscribe = (listener: () => void): (() => void) => {
  LISTENERS.add(listener);
  start();
  return () => LISTENERS.delete(listener);
};

export const useCurrentUser = (): Snapshot & {
  reload: () => Promise<void>;
} => {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => STORE.snapshot,
    () => LOADING,
  );
  return { ...snapshot, reload: () => refresh(true) };
};
