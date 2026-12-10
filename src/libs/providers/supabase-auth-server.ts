import { createServerClient } from "@supabase/ssr";
import { readEnv } from "../base/environment";
import type { CookieMethodsServer } from "@supabase/ssr";

export const getSupabaseAuthServer = (cookies: CookieMethodsServer) =>
  createServerClient(readEnv("SUPABASE_URL"), readEnv("SUPABASE_ANON_KEY"), {
    cookies,
    cookieOptions: { httpOnly: true, secure: !import.meta.env.DEV },
  }).auth;
