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
import { getSupabaseAuth } from "../../../libs/providers/supabase-auth";
import type { Provider } from "@supabase/supabase-js";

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
      };
    }
  | {
      user: null;
      auth: {
        signUp: () => Promise<void>;
        signIn: (
          provider: Provider,
          redirect: string,
        ) => Promise<string | null>;
        signInWithPassword: (
          email: string,
          password: string,
        ) => Promise<string | undefined>;
        exchangeCode: (code: string) => Promise<boolean>;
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

    const noUser = () => {
      deleteCookie("chair-flight-signed-in");
      return next<AuthContext>({
        context: {
          user: null,
          auth: {
            signUp: async () => {},
            signIn: async (provider: Provider, redirect: string) => {
              const { data, error } = await getSupabaseAuth().signInWithOAuth({
                provider,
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
              const credentials = { email, password };
              const { error } =
                await getSupabaseAuth().signInWithPassword(credentials);
              return error?.message;
            },
            exchangeCode: async (code: string) => {
              const auth = getSupabaseAuth();
              const { error } = await auth.exchangeCodeForSession(code);
              if (error) return false;
              setCookie("chair-flight-signed-in", "1", signedInCookieOptions);
              return true;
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

    const profile = await getProfile(claims.sub);
    if (!profile || !claims.email) return noUser();

    const isLiveUser = await hasAuthUser(claims.sub);
    if (!isLiveUser) return noUser();

    setResponseHeader("Cache-Control", "private, no-store");
    setCookie("chair-flight-signed-in", "1", signedInCookieOptions);

    const user = { ...profile, email: claims.email };

    return next<AuthContext>({
      context: {
        user,
        auth: {
          signOut: async () => {
            await getSupabaseAuth().signOut();
            deleteCookie("chair-flight-signed-in");
            throw redirect({ to: "/" });
          },
        },
      },
    });
  },
);
