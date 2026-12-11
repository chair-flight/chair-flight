import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import {
  deleteCookie,
  getCookies,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { hasAuthUser } from "../../../libs/data/auth/has-auth-user";
import { getProfile } from "../../../libs/data/user-profile/get-profile";
import { hasUsername } from "../../../libs/data/user-profile/has-username";
import { insertProfile } from "../../../libs/data/user-profile/insert-profile";
import { getSupabaseAuth } from "../../../libs/providers/supabase-auth";

type AuthContext =
  | {
      user: {
        id: string;
        username: string;
        role: "user" | "admin";
        createdAt: Date;
        email: string;
      };
      auth: {
        signOut: () => Promise<never>;
        updatePassword: (password: string) => Promise<string | undefined>;
        confirmEmail: (
          tokenHash: string,
          type: "email" | "recovery",
        ) => Promise<"signed-in" | "needs-username" | "failed">;
      };
    }
  | {
      user: null;
      needsUsername: boolean;
      auth: {
        signOut: () => Promise<never>;
        signInWithGoogle: (redirect: string) => Promise<string | null>;
        signInWithPassword: (
          email: string,
          password: string,
        ) => Promise<"signed-in" | "needs-username" | "unconfirmed" | "failed">;
        signUp: (account: {
          email: string;
          username: string;
          password: string;
          redirect: string;
        }) => Promise<{ error: string } | { needsConfirmation: boolean }>;
        requestPasswordReset: (email: string) => Promise<void>;
        confirmEmail: (
          tokenHash: string,
          type: "email" | "recovery",
        ) => Promise<"signed-in" | "needs-username" | "failed">;
        chooseUsername: (username: string) => Promise<string | undefined>;
        exchangeCode: (
          code: string,
        ) => Promise<"signed-in" | "needs-username" | "failed">;
      };
    };

export const authMiddleware = createMiddleware().server(
  async ({ next, request }) => {
    const cookieOptions = {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: !import.meta.env.DEV,
    } as const;
    const signedInCookieOptions = {
      ...cookieOptions,
      maxAge: 400 * 24 * 60 * 60,
    };

    const confirmEmail = async (
      tokenHash: string,
      type: "email" | "recovery",
    ): Promise<"signed-in" | "needs-username" | "failed"> => {
      const params = { token_hash: tokenHash, type };
      const { data, error } = await getSupabaseAuth().verifyOtp(params);
      if (error || !data.user) return "failed";
      const existing = await getProfile(data.user.id);
      const username = String(data.user.user_metadata.username);
      const isUsername = /^[A-Za-z0-9_]{3,20}$/.test(username);
      const canCreate = !existing && type === "email" && isUsername;
      const created = canCreate
        ? await insertProfile(data.user.id, username)
        : null;
      if (!existing && !created) return "needs-username";
      setCookie("chair-flight-signed-in", "1", signedInCookieOptions);
      return "signed-in";
    };

    const signOut = async (): Promise<never> => {
      await getSupabaseAuth().signOut();
      deleteCookie("chair-flight-signed-in");
      throw redirect({ to: "/" });
    };

    const noUser = (userIdWithoutProfile?: string) => {
      deleteCookie("chair-flight-signed-in");
      return next<AuthContext>({
        context: {
          user: null,
          needsUsername: Boolean(userIdWithoutProfile),
          auth: {
            signOut,
            signInWithGoogle: async (redirect: string) => {
              const { data, error } = await getSupabaseAuth().signInWithOAuth({
                provider: "google",
                options: {
                  redirectTo: `${new URL(request.url).origin}/auth/callback`,
                  skipBrowserRedirect: true,
                },
              });
              if (error || !data.url) return null;
              const isLocalPath = /^\/(?![/\\])[!-~]*$/.test(redirect);
              const target = isLocalPath ? redirect : "/";
              setCookie("chair-flight-auth-redirect", target, {
                ...cookieOptions,
                maxAge: 10 * 60,
              });
              return data.url;
            },
            signInWithPassword: async (email: string, password: string) => {
              const auth = getSupabaseAuth();
              const credentials = { email, password };
              const { data, error } =
                await auth.signInWithPassword(credentials);
              if (error?.code === "email_not_confirmed") return "unconfirmed";
              if (error) return "failed";
              const profile = await getProfile(data.user.id);
              return profile ? "signed-in" : "needs-username";
            },
            signUp: async ({ email, username, password, redirect }) => {
              const isTaken = await hasUsername(username);
              if (isTaken) return { error: "That username is taken." };
              const { data, error } = await getSupabaseAuth().signUp({
                email,
                password,
                options: { data: { username } },
              });
              if (error?.code === "user_already_exists") {
                return { error: "That email already has an account." };
              }
              if (error) return { error: error.message };
              if (!data.session) {
                const isLocalPath = /^\/(?![/\\])[!-~]*$/.test(redirect);
                const target = isLocalPath ? redirect : "/";
                setCookie("chair-flight-auth-redirect", target, {
                  ...cookieOptions,
                  maxAge: 60 * 60,
                });
                return { needsConfirmation: true };
              }
              const profile = await insertProfile(
                data.session.user.id,
                username,
              );
              if (!profile) return { error: "That username is taken." };
              setCookie("chair-flight-signed-in", "1", signedInCookieOptions);
              return { needsConfirmation: false };
            },
            requestPasswordReset: async (email: string) => {
              await getSupabaseAuth().resetPasswordForEmail(email);
            },
            confirmEmail,
            chooseUsername: async (username: string) => {
              if (!userIdWithoutProfile) return "Sign in with Google first.";
              const profile = await insertProfile(
                userIdWithoutProfile,
                username,
              );
              if (!profile) return "That username is taken.";
              setCookie("chair-flight-signed-in", "1", signedInCookieOptions);
              return undefined;
            },
            exchangeCode: async (code: string) => {
              const auth = getSupabaseAuth();
              const { data, error } = await auth.exchangeCodeForSession(code);
              if (error) return "failed";
              const profile = await getProfile(data.user.id);
              if (!profile) return "needs-username";
              setCookie("chair-flight-signed-in", "1", signedInCookieOptions);
              return "signed-in";
            },
          },
        },
      });
    };

    const cookies = Object.keys(getCookies());
    const hasSession = cookies.some((name) => name.startsWith("sb-"));
    if (!hasSession) return noUser();

    const auth = getSupabaseAuth();
    const session = await auth.getClaims().catch(() => null);
    if (!session) return noUser();

    const claims = session.data?.claims;
    if (!claims) return noUser();

    const isLiveUser = await hasAuthUser(claims.sub);
    if (!isLiveUser) return noUser();

    const profile = await getProfile(claims.sub);
    if (!profile) return noUser(claims.sub);
    if (!claims.email) return noUser();

    setResponseHeader("Cache-Control", "private, no-store");
    setCookie("chair-flight-signed-in", "1", signedInCookieOptions);

    const user = { ...profile, email: claims.email };

    return next<AuthContext>({
      context: {
        user,
        auth: {
          signOut,
          updatePassword: async (password: string) => {
            const { error } = await getSupabaseAuth().updateUser({ password });
            return error?.message;
          },
          confirmEmail,
        },
      },
    });
  },
);
